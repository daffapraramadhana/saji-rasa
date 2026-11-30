import {safe,json,body,sameOrigin,orderSchema,db,menus,settings,HttpError} from '@/lib/server';
import {authoritativeItems,jakartaDate,orderMessage} from '@/lib/domain';
export async function POST(req:Request){return safe(async()=>{sameOrigin(req);const input=orderSchema.parse(await body(req));const catalog=await menus();
 const existing=await db().prepare('SELECT reference,total FROM orders WHERE idempotency_key=?').bind(input.requestId).first<{reference:string;total:number}>();if(existing)return json({order:{reference:existing.reference,total:existing.total},duplicate:true});
 let items;try{items=authoritativeItems(input.items,catalog);}catch(e){throw new HttpError(409,(e as Error).message);}
 const total=items.reduce((s,x)=>s+x.subtotal,0);if(total!==input.expectedTotal)throw new HttpError(409,'Harga menu berubah. Tutup keranjang, perbarui halaman, lalu periksa kembali pesananmu.');
 const id=crypto.randomUUID(),reference='SR-'+jakartaDate().replaceAll('-','').slice(2)+'-'+id.slice(0,6).toUpperCase(),now=new Date().toISOString(),c=input.customer;
 const isDemo=items.some(x=>catalog.find(m=>m.id===x.menuId)?.isDemo);
 try{await db().prepare('INSERT INTO orders (id,reference,idempotency_key,customer_name,phone,event_date,event_time,address,occasion,notes,items_json,total,status,is_demo,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,reference,input.requestId,c.name,c.phone,c.date,c.time,c.address,c.occasion,c.notes,JSON.stringify(items),total,'baru',+isDemo,now,now).run();}catch(e){const duplicate=await db().prepare('SELECT reference,total FROM orders WHERE idempotency_key=?').bind(input.requestId).first<{reference:string;total:number}>();if(duplicate)return json({order:duplicate,duplicate:true});throw e;}
 const config=await settings();const message=orderMessage(reference,c,items,total);
 return json({order:{reference,total,items,isDemo,status:'baru'},whatsappUrl:config.whatsapp?'https://wa.me/'+config.whatsapp+'?text='+encodeURIComponent(message):null},201);
});}
