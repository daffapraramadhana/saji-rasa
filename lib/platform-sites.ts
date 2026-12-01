import { env } from 'cloudflare:workers';
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from '@/app/chatgpt-auth';
import type { MenuPhotoStorage } from './platform-types';

export const adminMode: 'sites' | 'password' = 'sites';
export const adminSignInPath = chatGPTSignInPath('/admin');
export const adminSignOutPath = chatGPTSignOutPath('/admin');
export const hasAdminPassword = () => false;
export const verifyAdminPassword = (_value: string) => false;
export const allowLoginAttempt = (_request: Request) => false;
export const sessionCookie = (_clear = false) => '';
export const platformDatabase = () => env.DB;

export async function getPlatformAdmin() {
  const user = await getChatGPTUser();
  const allowedEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
  return user && allowedEmail && user.email.trim().toLowerCase() === allowedEmail ? user : null;
}

export function menuPhotos(): MenuPhotoStorage | undefined {
  const bucket = env.BUCKET;
  if (!bucket) return;
  return {
    async put(key, data, contentType) {
      await bucket.put(`menus/${key}`, data, { httpMetadata: { contentType } });
    },
    async get(key) {
      return (await bucket.get(`menus/${key}`))?.body ?? null;
    },
  };
}
