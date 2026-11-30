import {safe,json,admin,db,orderRow} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){return safe(async()=>{await admin();const result=await db().prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100').all<Record<string,unknown>>();return json({orders:result.results.map(orderRow)});});}
