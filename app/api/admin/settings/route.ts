import {safe,json,settings,admin,body,settingsSchema,db} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){return safe(async()=>{await admin();return json({settings:await settings()});});}
export async function PUT(req:Request){return safe(async()=>{await admin(req);const values=settingsSchema.parse(await body(req));await db().batch(Object.entries(values).map(([k,v])=>db().prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k,v)));return json({settings:values});});}
