import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
const base=process.env.SAJI_TEST_URL || 'http://127.0.0.1:5173';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Integration tests are local-only.');
let cookie='';
async function request(path,method='GET',data,authenticated=false,origin=base){const res=await fetch(base+path,{method,headers:{Origin:origin,...(authenticated?{Cookie:cookie}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});const raw=await res.text();let parsed;try{parsed=JSON.parse(raw);}catch{parsed={error:raw};}return{status:res.status,data:parsed};}
let r=await request('/api/admin/menus');assert.equal(r.status,403);console.log('PASS anonymous admin access denied');
r=await request('/api/catalog');assert.equal(r.status,200);assert.ok(r.data.menus.length>=4);
const adminPassword = process.env.SAJI_TEST_ADMIN_PASSWORD;
let signIn;
if (adminPassword) {
  const login = (password, origin=base) => fetch(base+'/api/admin/session', {
    method: 'POST', headers: { Origin: origin }, body: new URLSearchParams({ password }), redirect: 'manual',
  });
  assert.equal((await login(adminPassword, 'https://foreign.invalid')).status, 403);
  assert.equal((await login('incorrect-password')).headers.get('location'), '/admin?login=invalid');
  signIn = await login(adminPassword);
  assert.equal(signIn.status, 303);
  assert.match(signIn.headers.get('set-cookie'), /HttpOnly; SameSite=Lax; Secure/);
  console.log('PASS production admin password and secure session cookie');
} else {
  signIn = await fetch(base+'/signin-with-chatgpt?return_to=%2Fadmin',{redirect:'manual'});
}
cookie=signIn.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');assert.ok(cookie);
const settingsResult=await request('/api/admin/settings','GET',undefined,true);assert.equal(settingsResult.status,200);const originalSettings=settingsResult.data.settings;
const menu={name:'Menu Uji Lokal',description:'Fixture pengujian lokal, bukan menu produksi.',category:'Nasi kotak',price:37000,minQty:5,imageUrl:'/assets/hero-sajian.png',available:true,isDemo:true};
r=await request('/api/admin/menus','POST',menu,true,'https://foreign.invalid');assert.equal(r.status,403);console.log('PASS cross-origin admin mutations denied');
r=await request('/api/admin/menus','POST',menu,true);assert.equal(r.status,201);const id=r.data.id;
r=await request('/api/catalog');assert.ok(r.data.menus.some(x=>x.id===id&&x.price===37000));console.log('PASS admin-created menu appears in shared catalog');
r=await request('/api/admin/menus/'+id,'PUT',{...menu,price:39000,available:false},true);assert.equal(r.status,200);
const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
let order={requestId:randomUUID(),customer:{name:'Uji Lokal',phone:'081234567890',date,time:'12:00',address:'Alamat uji lokal, tidak untuk dikirim',occasion:'Pengujian lokal',notes:'Pengujian otomatis lokal'},items:[{menuId:id,quantity:5}],expectedTotal:195000,website:''};
r=await request('/api/orders','POST',order);assert.equal(r.status,409);console.log('PASS unavailable menus rejected');
await request('/api/admin/menus/'+id,'PUT',{...menu,price:39000},true);
r=await request('/api/orders','POST',{...order,items:[{menuId:id,quantity:1}],expectedTotal:39000});assert.equal(r.status,409);
r=await request('/api/orders','POST',{...order,expectedTotal:1});assert.equal(r.status,409);console.log('PASS minimum quantity and price tampering rejected');
r=await request('/api/orders','POST',order);assert.equal(r.status,201);assert.equal(r.data.order.total,195000);assert.equal(r.data.whatsappUrl,null);const reference=r.data.order.reference;
r=await request('/api/orders','POST',order);assert.equal(r.status,200);assert.equal(r.data.order.reference,reference);assert.equal(r.data.duplicate,true);console.log('PASS order persistence and duplicate submission protection');
r=await request('/api/admin/orders','GET',undefined,true);const stored=r.data.orders.find(x=>x.reference===reference);assert.ok(stored);assert.equal(stored.items[0].price,39000);
r=await request('/api/admin/orders/'+stored.id,'PATCH',{status:'dikonfirmasi'},true);assert.equal(r.status,200);console.log('PASS admin can read and update order status');
r=await request('/api/admin/settings','PUT',{...originalSettings,whatsapp:'081234567890',serviceArea:'Area uji lokal'},true);assert.equal(r.status,200);assert.equal(r.data.settings.whatsapp,'6281234567890');await request('/api/admin/settings','PUT',originalSettings,true);console.log('PASS business settings validate and persist');
const bytes=await fs.readFile(new URL('../public/assets/logo.png',import.meta.url));const uploadForm=new FormData();uploadForm.set('file',new Blob([bytes],{type:'image/png'}),'local-test.png');let upload=await fetch(base+'/api/admin/upload',{method:'POST',headers:{Origin:base,Cookie:cookie},body:uploadForm});assert.equal(upload.status,201);const image=await upload.json();let media=await fetch(base+image.url);assert.equal(media.status,200);assert.match(media.headers.get('content-type'),/image\/png/);
const invalidForm=new FormData();invalidForm.set('file',new Blob(['<svg/>'],{type:'image/svg+xml'}),'bad.svg');upload=await fetch(base+'/api/admin/upload',{method:'POST',headers:{Origin:base,Cookie:cookie},body:invalidForm});assert.equal(upload.status,400);console.log('PASS image upload, storage, serving, and invalid-type rejection');
r=await request('/api/admin/menus/'+id,'DELETE',undefined,true);assert.equal(r.status,200);r=await request('/api/catalog');assert.ok(!r.data.menus.some(x=>x.id===id));
r=await request('/api/admin/menus/'+id,'PATCH',undefined,true);assert.equal(r.status,200);r=await request('/api/catalog');assert.ok(r.data.menus.some(x=>x.id===id));await request('/api/admin/menus/'+id,'DELETE',undefined,true);console.log('PASS menu archival and restoration');
console.log('All local API integration checks passed. Fixtures remain only in the local preview database.');
