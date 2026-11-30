import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Saji Rasa — Rasa yang gak pernah hilang',description:'Catering untuk keseharian dan momen bersama. Jelajahi menu Saji Rasa, pilih jumlah porsi, dan rencanakan pesananmu.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>;}
