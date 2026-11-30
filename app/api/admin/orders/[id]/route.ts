import {safe,json,admin,body,db,HttpError} from '@/lib/server';
import {z} from 'zod';
export async function PATCH(req:Request,ctx:{params:Promise<{id:string}>}){return safe(async()=>{await admin(req);const {id}=await ctx.params;const {status}=z.object({status:z.enum(['baru','dikonfirmasi','selesai','dibatalkan'])}).parse(await body(req));const result=await db().prepare('UPDATE orders SET status=?,updated_at=? WHERE id=?').bind(status,new Date().toISOString(),id).run();if(!result.meta.changes)throw new HttpError(404,'Pesanan tidak ditemukan.');return json({ok:true});});}
