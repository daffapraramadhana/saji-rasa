import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { cookies } from 'next/headers';
import type { MenuPhotoStorage, SqlStatement, StoreDatabase } from './platform-types';

const cookieName = 'saji_rasa_admin';
const sessionSeconds = 12 * 60 * 60;
const loginWindow = 5 * 60 * 1000;
const loginAttempts = new Map<string, { count: number; expires: number }>();
let database: DatabaseSync | undefined;

export const adminMode: 'sites' | 'password' = 'password';
export const adminSignInPath = '/api/admin/session';
export const adminSignOutPath = '/api/admin/session';

const deriveKey = promisify(scrypt);

function adminConfig() {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash !== undefined) {
    const match = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(hash);
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!match || !secret || secret.length < 32) return null;
    return {
      salt: Buffer.from(match[1], 'hex'),
      expected: Buffer.from(match[2], 'hex'),
      sessionKey: createHmac('sha256', secret).update(hash).digest('hex'),
    };
  }
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 16 ? { password, sessionKey: password } : null;
}

export function hasAdminPassword() {
  return Boolean(adminConfig());
}

function equal(left: string, right: string) {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

export async function verifyAdminPassword(value: string) {
  const config = adminConfig();
  if (!config || !value || value.length > 512) return false;
  if (config.password !== undefined) return equal(value, config.password);
  const actual = await deriveKey(value, config.salt, 32) as Buffer;
  return timingSafeEqual(actual, config.expected);
}

export function allowLoginAttempt(request: Request) {
  const now = Date.now();
  const key = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'default';
  for (const [address, attempt] of loginAttempts) {
    if (attempt.expires <= now) loginAttempts.delete(address);
  }
  const attempt = loginAttempts.get(key);
  if (attempt) return ++attempt.count <= 10;
  if (loginAttempts.size >= 1000) return false;
  loginAttempts.set(key, { count: 1, expires: now + loginWindow });
  return true;
}

function signature(payload: string, password: string) {
  return createHmac('sha256', password).update('Saji Rasa admin session\0').update(payload).digest('base64url');
}

export function sessionCookie(clear = false) {
  const password = adminConfig()?.sessionKey;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  const attributes = `Path=/; HttpOnly; SameSite=Lax${secure}`;
  if (clear || !password) return `${cookieName}=; ${attributes}; Max-Age=0`;
  const expires = Math.floor(Date.now() / 1000) + sessionSeconds;
  const payload = `${expires}.${randomBytes(18).toString('base64url')}`;
  return `${cookieName}=${payload}.${signature(payload, password)}; ${attributes}; Max-Age=${sessionSeconds}`;
}

export async function getPlatformAdmin() {
  const password = adminConfig()?.sessionKey;
  const value = (await cookies()).get(cookieName)?.value;
  if (!password || !value || !/^\d{10}\.[\w-]{24}\.[\w-]{43}$/.test(value)) return null;
  const [expires, nonce, token] = value.split('.');
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return null;
  if (!equal(token, signature(`${expires}.${nonce}`, password))) return null;
  return { displayName: 'Admin Saji Rasa', email: process.env.ADMIN_EMAIL?.trim() || '' };
}

function dataDirectory() {
  const directory = process.env.SAJI_DATA_DIR || join(homedir(), '.saji-rasa');
  if (!isAbsolute(directory)) throw new Error('SAJI_DATA_DIR must be an absolute path.');
  return directory;
}

function sqlite() {
  if (database) return database;
  const folder = dataDirectory();
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(join(folder, 'store.sqlite3'));
  try {
    connection.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; BEGIN IMMEDIATE;');
    const directory = join(process.cwd(), 'drizzle');
    const migrations = readdirSync(directory).filter((file) => /^\d+_.+\.sql$/.test(file)).sort();
    if (!migrations.length) throw new Error('Database migrations are missing.');
    const version = Number(connection.prepare('PRAGMA user_version').get()?.user_version);
    if (version > migrations.length) throw new Error('The database requires a newer application version.');
    for (const file of migrations.slice(version)) connection.exec(readFileSync(join(directory, file), 'utf8'));
    connection.exec(`PRAGMA user_version = ${migrations.length}; COMMIT;`);
    database = connection;
    return connection;
  } catch (error) {
    connection.close();
    throw error;
  }
}

class NodeStatement implements SqlStatement {
  private parameters: (string | number | null)[] = [];
  private readonly statement;

  constructor(connection: DatabaseSync, sql: string) {
    this.statement = connection.prepare(sql);
  }

  bind(...values: (string | number | null)[]) {
    this.parameters = values;
    return this;
  }

  async first<T>() {
    return (this.statement.get(...this.parameters) as T | undefined) ?? null;
  }

  async all<T>() {
    return { results: this.statement.all(...this.parameters) as T[] };
  }

  execute() {
    return { meta: { changes: Number(this.statement.run(...this.parameters).changes) } };
  }

  async run() {
    return this.execute();
  }
}

export function platformDatabase(): StoreDatabase {
  const connection = sqlite();
  return {
    prepare: (sql) => new NodeStatement(connection, sql),
    async batch(statements) {
      connection.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map((statement) => (statement as NodeStatement).execute());
        connection.exec('COMMIT');
        return results;
      } catch (error) {
        connection.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

export function menuPhotos(): MenuPhotoStorage {
  const directory = join(dataDirectory(), 'menus');
  return {
    async put(key, data) {
      mkdirSync(directory, { recursive: true, mode: 0o700 });
      await writeFile(join(directory, key), new Uint8Array(data), { flag: 'wx', mode: 0o600 });
    },
    async get(key) {
      try {
        const data = await readFile(join(directory, key));
        return new Uint8Array(data);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw error;
      }
    },
  };
}
