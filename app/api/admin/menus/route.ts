import {safe,json,menus,admin,body,menuSchema,db} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){return safe(async()=>{await admin();return json({menus:await menus(true)});});}
export async function POST(req:Request){return safe(async()=>{await admin(req);const m=menuSchema.parse(await body(req));const id=crypto.randomUUID(),now=new Date().toISOString();await db().prepare('INSERT INTO menus (id,name,description,category,price,min_qty,image_url,available,is_demo,sort_order,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,100,?,?)').bind(id,m.name,m.description,m.category,m.price,m.minQty,m.imageUrl,+m.available,+m.isDemo,now,now).run();return json({id},201);});}
