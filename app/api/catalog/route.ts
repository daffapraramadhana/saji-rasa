import {safe,json,menus,settings} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){return safe(async()=>json({menus:await menus(),settings:await settings()}));}
