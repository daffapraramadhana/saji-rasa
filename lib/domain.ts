export type MenuItem = {id:string;name:string;description:string;category:string;price:number;minQty:number;imageUrl:string;available:boolean;isDemo:boolean;deletedAt?:string|null};
export type StoreSettings = {whatsapp:string;serviceArea:string;deliveryNote:string};
export type CartItem = {menuId:string;quantity:number};
export type OrderItem = {menuId:string;name:string;price:number;quantity:number;subtotal:number;quote?:boolean};
export type Customer = {name:string;phone:string;date:string;time:string;address:string;occasion:string;notes:string};
export type Order = {id:string;reference:string;customerName:string;phone:string;eventDate:string;eventTime:string;address:string;occasion:string;notes:string;items:OrderItem[];total:number;status:string;isDemo:boolean;createdAt:string};
export type CatalogResponse={menus:MenuItem[];settings:StoreSettings;error?:string};
export type OrderResponse={order:{reference:string;total:number;items?:OrderItem[];isDemo?:boolean};whatsappUrl?:string|null;duplicate?:boolean;error?:string};
export const categories=['Nasi kotak','Tumpeng','Snack box','Prasmanan','Menu khusus'];
export const rupiah=(n:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
export function jakartaDate(date=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
export function normalizePhone(value:string){const digits=value.replace(/[\s()+-]/g,'');return digits.startsWith('0')?'62'+digits.slice(1):digits;}
export function validPhone(value:string){return /^62[1-9]\d{7,12}$/.test(normalizePhone(value));}
export function cartTotal(cart:CartItem[],menus:MenuItem[]){return cart.reduce((sum,x)=>sum+(menus.find(m=>m.id===x.menuId)?.price??0)*x.quantity,0);}
export function needsQuote(m: MenuItem) {return m.category==='Tumpeng' && m.price===0;}
export function estimate(total:number,quote:boolean) {
 return quote ? (total ? rupiah(total)+' + tumpeng' : 'Menunggu konfirmasi') : rupiah(total);
}
export function authoritativeItems(cart:CartItem[],menus:MenuItem[]):OrderItem[]{
 const merged=new Map<string,number>();
 for(const x of cart){if(!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>5000)throw new Error('Jumlah porsi tidak valid.');merged.set(x.menuId,(merged.get(x.menuId)??0)+x.quantity);}
 return [...merged].map(([menuId,quantity])=>{const menu=menus.find(m=>m.id===menuId&&!m.deletedAt);if(!menu||!menu.available)throw new Error('Ada menu yang sudah tidak tersedia. Silakan perbarui pilihanmu.');if(quantity<menu.minQty||quantity>5000)throw new Error(`Jumlah ${menu.name} minimal ${menu.minQty} porsi dan maksimal 5.000 porsi.`);return{menuId,name:menu.name,price:menu.price,quantity,subtotal:menu.price*quantity,...(needsQuote(menu)?{quote:true}:{})};});
}
export function orderMessage(reference:string,customer:Customer,items:OrderItem[],total:number){return `Halo Saji Rasa, saya ingin konfirmasi permintaan pesanan ${reference}.\n\nNama: ${customer.name}\nWhatsApp: ${customer.phone}\nTanggal: ${customer.date}\nJam: ${customer.time}\nKeperluan: ${customer.occasion}\nAlamat: ${customer.address}\n\n${items.map(x=>x.quote?`${x.name} — ${x.quantity} tamu (harga perlu dikonfirmasi)`:`${x.name} — ${x.quantity} porsi × ${rupiah(x.price)} = ${rupiah(x.subtotal)}`).join('\n')}\n\nEstimasi menu: ${estimate(total,items.some(x=>x.quote))}\nCatatan: ${customer.notes||'-'}\n\nMohon konfirmasi ketersediaan menu, jadwal, dan ongkir. Terima kasih.`;}
