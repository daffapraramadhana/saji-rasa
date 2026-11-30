import type {MenuItem} from './domain';
export const seedMenus:MenuItem[]=[
 {id:'menu-rumahan',name:'Paket Rasa Rumahan',description:'Nasi hangat, ayam bakar, tumis sayur, sambal, dan lalapan. Akrab di setiap suapan.',category:'Nasi kotak',price:35000,minQty:10,imageUrl:'/assets/hero-sajian.png',available:true,isDemo:true},
 {id:'menu-nusantara',name:'Paket Lauk Nusantara',description:'Nasi putih, rendang, tumis buncis, perkedel, dan sambal. Untuk selera yang kaya cerita.',category:'Nasi kotak',price:45000,minQty:10,imageUrl:'/assets/menu-nusantara.png',available:true,isDemo:true},
 {id:'menu-prasmanan',name:'Prasmanan Hangat',description:'Pilihan nasi, lauk utama, dan sayur untuk dinikmati bersama di satu meja.',category:'Prasmanan',price:75000,minQty:30,imageUrl:'/assets/menu-prasmanan.png',available:true,isDemo:true},
 {id:'menu-snack',name:'Snack Box Teman Ngobrol',description:'Risoles, dadar gulung, dan kue lapis. Teman kecil untuk obrolan yang panjang.',category:'Snack box',price:20000,minQty:20,imageUrl:'/assets/menu-snack.png',available:true,isDemo:true},
];
