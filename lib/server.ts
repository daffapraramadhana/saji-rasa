import {getPlatformAdmin, platformDatabase} from '#saji-platform';
import type {StoreDatabase} from './platform-types';
import {z} from 'zod';
import {categories,normalizePhone,validPhone,jakartaDate,type MenuItem,type Order} from './domain';
import {seedMenus} from './seed';

export class HttpError extends Error{constructor(public status:number,message:string){super(message);}}
export function db(): StoreDatabase {const database=platformDatabase();if(!database)throw new HttpError(503,'Database belum tersedia. Silakan coba lagi.');return database;}
export function json(value:unknown,status=200){return Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
export async function safe(action:()=>Promise<Response>){try{return await action();}catch(e){if(e instanceof HttpError)return json({error:e.message},e.status);if(e instanceof z.ZodError)return json({error:e.errors[0]?.message??'Periksa kembali data yang kamu isi.'},400);console.error('Request failed',e instanceof Error?e.message:'Unknown error');return json({error:'Ada kendala menyimpan data. Silakan coba lagi.'},503);}}
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  const forwardedProtocol = req.headers.get('x-forwarded-proto');
  if (origin === new URL(req.url).origin) return;
  if (host && (forwardedProtocol === 'https' || forwardedProtocol === 'http') && origin === `${forwardedProtocol}://${host}`) return;
  throw new HttpError(403, 'Permintaan tidak diizinkan.');
}
export async function body(req:Request){if(!req.headers.get('content-type')?.includes('application/json'))throw new HttpError(415,'Gunakan data JSON.');const text=await req.text();if(text.length>24000)throw new HttpError(413,'Data terlalu besar.');try{return JSON.parse(text);}catch{throw new HttpError(400,'Format data tidak valid.');}}
export const isAdmin = getPlatformAdmin;
export async function admin(req?:Request){const user=await isAdmin();if(!user)throw new HttpError(403,'Masuk sebagai admin untuk melanjutkan.');if(req)sameOrigin(req);return user;}
export async function seed(){const database=db();const marker=await database.prepare("SELECT value FROM settings WHERE key='seeded_v1'").first();if(marker)return;
 const now=new Date().toISOString();await database.batch([
 ...seedMenus.map((m,i)=>database.prepare('INSERT OR IGNORE INTO menus (id,name,description,category,price,min_qty,image_url,available,is_demo,sort_order,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(m.id,m.name,m.description,m.category,m.price,m.minQty,m.imageUrl,1,1,i,now,now)),
 database.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('whatsapp','')"),database.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('serviceArea','')"),database.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('deliveryNote',?)").bind('Ketersediaan menu, jadwal, dan ongkir dikonfirmasi oleh tim Saji Rasa.'),database.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('seeded_v1','1')")]);
}
export function menuRow(r:Record<string,unknown>):MenuItem{return{id:String(r.id),name:String(r.name),description:String(r.description),category:String(r.category),price:Number(r.price),minQty:Number(r.min_qty),imageUrl:String(r.image_url),available:!!r.available,isDemo:!!r.is_demo,deletedAt:r.deleted_at?String(r.deleted_at):null};}
export async function menus(includeArchived=false){await seed();const result=await db().prepare(`SELECT * FROM menus ${includeArchived?'':'WHERE deleted_at IS NULL'} ORDER BY sort_order, created_at`).all<Record<string,unknown>>();return result.results.map(menuRow);}
export async function settings(){await seed();const result=await db().prepare('SELECT key,value FROM settings WHERE key != ?').bind('seeded_v1').all<{key:string;value:string}>();return Object.fromEntries(result.results.map(x=>[x.key,x.value])) as {whatsapp:string;serviceArea:string;deliveryNote:string};}
const imageUrl=z.string().max(1000).refine(v=>v.startsWith('/assets/')||/^\/api\/media\/[a-f0-9-]+\.(png|jpg|webp)$/.test(v)||(()=>{try{return new URL(v).protocol==='https:';}catch{return false;}})(),'Gunakan foto yang diunggah atau URL HTTPS yang valid.');
export const menuSchema=z.object({name:z.string().trim().min(2,'Nama menu minimal 2 karakter.').max(80),description:z.string().trim().min(5,'Tambahkan deskripsi menu.').max(300),category:z.string().refine(x=>categories.includes(x),'Kategori tidak valid.'),price:z.number().int().min(0,'Harga tidak boleh negatif.').max(10000000),minQty:z.number().int().min(1,'Minimal porsi harus lebih dari nol.').max(5000),imageUrl,available:z.boolean(),isDemo:z.boolean()});
export const settingsSchema=z.object({whatsapp:z.string().trim().max(24).refine(x=>!x||validPhone(x),'Nomor WhatsApp harus valid, misalnya diawali 08 atau 62.').transform(x=>x?normalizePhone(x):''),serviceArea:z.string().trim().max(250),deliveryNote:z.string().trim().min(5).max(400)});
export const customerSchema=z.object({name:z.string().trim().min(2,'Nama minimal 2 karakter.').max(80),phone:z.string().trim().refine(validPhone,'Nomor WhatsApp belum valid.').transform(normalizePhone),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Tanggal belum valid.').refine(v=>{const d=new Date(v+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v&&v>=jakartaDate();},'Pilih tanggal hari ini atau sesudahnya.'),time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/,'Jam belum valid.'),address:z.string().trim().min(10,'Alamat minimal 10 karakter.').max(600),occasion:z.string().trim().min(1).max(80),notes:z.string().trim().max(600).default('')});
export const orderSchema=z.object({requestId:z.string().uuid(),customer:customerSchema,items:z.array(z.object({menuId:z.string().max(80),quantity:z.number().int().min(1).max(5000)})).min(1,'Pilih menu terlebih dahulu.').max(30),expectedTotal:z.number().int().nonnegative().max(1000000000),website:z.string().max(0).optional()});
export function orderRow(r:Record<string,unknown>):Order{return{id:String(r.id),reference:String(r.reference),customerName:String(r.customer_name),phone:String(r.phone),eventDate:String(r.event_date),eventTime:String(r.event_time),address:String(r.address),occasion:String(r.occasion),notes:String(r.notes),items:JSON.parse(String(r.items_json)),total:Number(r.total),status:String(r.status),isDemo:!!r.is_demo,createdAt:String(r.created_at)};}
