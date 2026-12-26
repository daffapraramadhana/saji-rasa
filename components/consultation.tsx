import { useRef, useState } from "react";
import "./consultation.css";
import { Copy, X } from "lucide-react";

export type Contact = { message: string; whatsapp: string };
export default function Consultation({ contact, className, children }: {
  contact: Contact;
  className: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const draft = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");
  async function copy() {
    if (!draft.current) return;
    try {
      await navigator.clipboard.writeText(draft.current.value);
      setStatus("Pesan disalin.");
    } catch {
      draft.current.select();
      setStatus("Pilih Salin di perangkatmu.");
    }
  }

  const { message, whatsapp } = contact;
  const label = "Pesan WhatsApp";
  if (whatsapp) return <a className={className} href={"https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message)}>{children}</a>;
  return <>
    <button type="button" className={className} onClick={() => {
      if (draft.current) draft.current.value = message;
      setStatus("");
      dialog.current?.showModal();
    }}>{children}</button>
    <dialog ref={dialog} className="wa-draft" aria-label={label}>
      <div>
        <h3>{label}</h3>
        <button className="icon-button" aria-label="Tutup" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <p>Nomor bisnis belum tersedia. Salin draf ini untuk dikirim sendiri.</p>
      <textarea ref={draft} aria-label="Draf pesan WhatsApp" rows={8}/>
      <button type="button" className="button primary" onClick={copy}><Copy size={18}/>Salin pesan</button>
      <p role="status">{status}</p>
    </dialog>
  </>;
}
