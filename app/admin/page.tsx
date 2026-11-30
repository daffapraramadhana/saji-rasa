import {getChatGPTUser,chatGPTSignInPath} from '@/app/chatgpt-auth';
import {isAdmin} from '@/lib/server';
import Brand from '@/components/brand';
import AdminPanel from '@/components/admin-panel';
export const dynamic='force-dynamic';
export default async function AdminPage(){const user=await getChatGPTUser();if(!user)return <main className="admin-login"><a href="/"><Brand/></a><div><p className="eyebrow">Dapur digital Saji Rasa</p><h1>Selamat datang<br/>kembali.</h1><p>Masuk dengan akun admin untuk mengelola menu dan permintaan pesanan.</p><a className="button primary" href={chatGPTSignInPath('/admin')} target="_top">Masuk dengan ChatGPT</a><a className="text-link" href="/">Kembali ke website</a></div></main>;
 if(!await isAdmin())return <main className="admin-login"><Brand/><div><h1>Akses khusus admin.</h1><p>Akun ini belum memiliki akses pengelolaan Saji Rasa.</p><a className="button secondary" href="/">Kembali ke website</a></div></main>;
 return <AdminPanel displayName={user.displayName} email={user.email}/>;}
