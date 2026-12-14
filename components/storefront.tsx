"use client";
import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag,
  Plus,
  X,
  Menu as MenuIcon,
  Utensils,
  MapPin,
  Search,
  CheckCircle2,
  MessageCircle,
  ClipboardList,
} from "lucide-react";
import Hero, { Rays } from "./hero";
import Brand from "./brand";
import OrderDrawer from "./order-drawer";
import { seedMenus } from "@/lib/seed";
import {
  categories,
  rupiah,
  cartTotal,
  type MenuItem,
  type CartItem,
  type StoreSettings,
  type CatalogResponse,
} from "@/lib/domain";
const defaults: StoreSettings = {
  whatsapp: "",
  serviceArea: "",
  deliveryNote:
    "Ketersediaan menu, jadwal, dan ongkir dikonfirmasi oleh tim Saji Rasa.",
};
const faqs = [
  [
    "Bagaimana cara memesan?",
    "Pilih menu, tentukan jumlah porsi, lalu isi tanggal dan detail kebutuhanmu. Permintaan akan tersimpan untuk dikonfirmasi oleh Saji Rasa.",
  ],
  [
    "Bisa menyesuaikan menu untuk acara?",
    "Ceritakan kebutuhan, preferensi makanan, atau pantangan pada kolom catatan pemesanan. Tim Saji Rasa akan membantu mengecek pilihan yang sesuai.",
  ],
  [
    "Apakah harga sudah termasuk pengiriman?",
    "Estimasi yang ditampilkan adalah biaya menu. Biaya pengiriman dan ketersediaan jadwal akan dikonfirmasi sebelum pesanan disepakati.",
  ],
  [
    "Bagaimana kalau detail pesanan berubah?",
    "Sampaikan perubahan kepada Saji Rasa dengan menyebutkan nomor permintaan pesananmu. Tim akan mengecek penyesuaiannya bersama kamu.",
  ],
];

const sections = [
  ["beranda", "Beranda"],
  ["menu", "Menu & Paket"],
  ["tentang", "Tentang Kami"],
  ["cara-pesan", "Cara Pesan"],
  ["faq", "FAQ"],
];
function menuImage(url: string) {
  return seedMenus.some((item) => item.imageUrl === url)
    ? url.replace(".png", ".webp")
    : url;
}
export default function Storefront() {
  const [active, setActive] = useState("beranda");
  useEffect(() => {
    const track = () => {
      const section = sections.findLast(
        ([id]) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <= 140,
      );
      setActive(section?.[0] ?? "beranda");
    };
    track();
    window.addEventListener("scroll", track, { passive: true });
    return () => window.removeEventListener("scroll", track);
  }, []);
  const [menus, setMenus] = useState<MenuItem[]>(seedMenus),
    [settings, setSettings] = useState(defaults),
    [cart, setCart] = useState<CartItem[]>([]),
    [ready, setReady] = useState(false),
    [filter, setFilter] = useState("Semua"),
    [search, setSearch] = useState(""),
    [drawer, setDrawer] = useState(false),
    [mobileNav, setMobileNav] = useState(false),
    [notice, setNotice] = useState(""),
    [catalogError, setCatalogError] = useState("");
  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      const data = (await res.json()) as CatalogResponse;
      if (!res.ok) throw new Error(data.error);
      setMenus(data.menus);
      setSettings({ ...defaults, ...data.settings });
      setCatalogError("");
    } catch {
      setCatalogError("Katalog belum dapat diperbarui. Silakan coba lagi.");
    }
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void load();
      try {
        const saved = JSON.parse(
          localStorage.getItem("saji-rasa-cart-v1") || "[]",
        );
        if (Array.isArray(saved))
          setCart(
            saved
              .filter(
                (x) =>
                  typeof x.menuId === "string" &&
                  Number.isInteger(x.quantity) &&
                  x.quantity > 0 &&
                  x.quantity <= 5000,
              )
              .slice(0, 30),
          );
      } catch {}
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [load]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("saji-rasa-cart-v1", JSON.stringify(cart));
      } catch {}
  }, [cart, ready]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const add = (m: MenuItem) => {
    setCart((old) => {
      const item = old.find((x) => x.menuId === m.id);
      return item
        ? old.map((x) =>
            x.menuId === m.id
              ? { ...x, quantity: Math.min(x.quantity + 1, 5000) }
              : x,
          )
        : [...old, { menuId: m.id, quantity: m.minQty }];
    });
    setNotice(`${m.name} masuk ke pilihanmu.`);
  };
  const total = cartTotal(cart, menus),
    count = cart.reduce((s, x) => s + x.quantity, 0);
  const visible = menus.filter(
    (m) =>
      !m.deletedAt &&
      (filter === "Semua" || m.category === filter) &&
      `${m.name} ${m.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  const contact = settings.whatsapp
    ? "https://wa.me/" +
      settings.whatsapp +
      "?text=" +
      encodeURIComponent(
        "Halo Saji Rasa, saya ingin bertanya tentang catering.",
      )
    : "#menu";
  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <a
            href="#beranda"
            className="brand-link"
            aria-label="Saji Rasa, beranda"
          >
            <Brand light />
          </a>
          <nav
            className={mobileNav ? "main-nav is-open" : "main-nav"}
            aria-label="Navigasi utama"
          >
            {sections.map(([id, title]) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setMobileNav(false)}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="cart-nav"
              onClick={() => {
                setMobileNav(false);
                setDrawer(true);
              }}
              aria-label={`Buka keranjang, ${count} porsi`}
            >
              <ShoppingBag size={21} />
              <span>Keranjang</span>
              <span className="cart-count">{cart.length}</span>
            </button>
            <button
              className="mobile-toggle icon-button"
              onClick={() => setMobileNav(!mobileNav)}
              aria-label={mobileNav ? "Tutup navigasi" : "Buka navigasi"}
              aria-expanded={mobileNav}
            >
              {mobileNav ? <X /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <Hero />
        <section className="menu-section section-shell" id="menu">
          {catalogError && (
            <div className="error-banner" role="alert">
              {catalogError}
              <button onClick={load}>Coba lagi</button>
            </div>
          )}
          <div className="menu-toolbar">
            <h2>
              Menu &amp; Paket
              <Rays />
            </h2>
            <div className="category-tabs" aria-label="Kategori menu">
              {[
                "Semua",
                ...categories.filter((x) =>
                  menus.some((m) => m.category === x && !m.deletedAt),
                ),
              ].map((x) => (
                <button
                  key={x}
                  onClick={() => setFilter(x)}
                  className={filter === x ? "active" : ""}
                  aria-pressed={filter === x}
                >
                  {x}
                </button>
              ))}
            </div>
            <label className="menu-search">
              <Search size={18} />
              <span className="sr-only">Cari menu</span>
              <input
                placeholder="Cari menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>
          <div className="menu-grid">
            {visible.map((m) => (
              <article className="menu-card" key={m.id}>
                <div className="menu-photo">
                  <img
                    src={menuImage(m.imageUrl)}
                    alt={m.name}
                    loading="lazy"
                    onError={(e) => {
                      if (
                        !e.currentTarget.src.endsWith("/assets/hero-sajian.png")
                      )
                        e.currentTarget.src = "/assets/hero-sajian.png";
                    }}
                  />
                  {m.isDemo && <span className="photo-label">Menu contoh</span>}
                  {!m.available && (
                    <span className="soldout">Belum tersedia</span>
                  )}
                </div>
                <div className="menu-card-body">
                  <p className="menu-category">{m.category}</p>
                  <h3>{m.name}</h3>
                  <p className="menu-description">{m.description}</p>
                  <div className="menu-meta">
                    <span>Min. {m.minQty} porsi</span>
                    {m.isDemo && <span>Harga contoh</span>}
                  </div>
                  <div className="menu-card-bottom">
                    <div>
                      <strong>{rupiah(m.price)}</strong>
                      <small>/ porsi</small>
                    </div>
                    <button
                      className="add-menu"
                      disabled={!m.available}
                      onClick={() => add(m)}
                      aria-label={`Tambahkan ${m.name}`}
                    >
                      <Plus size={18} />
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!visible.length && (
            <div className="empty-state">
              <Search size={30} />
              <h3>Sajianmu belum ketemu?</h3>
              <p>Coba kata lain atau lihat semua pilihan menu.</p>
              <button
                className="button secondary"
                onClick={() => {
                  setFilter("Semua");
                  setSearch("");
                }}
              >
                Lihat semua menu
              </button>
            </div>
          )}
          <p className="menu-endnote">
            Ada preferensi makanan atau kebutuhan khusus? Ceritakan di catatan
            pesananmu.
          </p>
        </section>
        <section className="about-section" id="tentang">
          <div className="section-shell about-grid">
            <div className="about-photo">
              <img
                src="/assets/kemasan.webp"
                alt="Konsep kemasan Saji Rasa berwarna hijau tua dan krem"
                loading="lazy"
              />
              <span className="image-caption">Konsep kemasan</span>
            </div>
            <div className="about-copy">
              <p className="eyebrow">Lebih dekat dengan Saji Rasa</p>
              <h2>
                Setiap sajian,
                <br />
                punya cerita
                <br />
                <em>yang tinggal.</em>
              </h2>
              <p>
                Ada obrolan di sela makan siang. Ada keluarga yang akhirnya
                berkumpul. Ada momen kecil yang jadi berarti karena dinikmati
                bersama.
              </p>
              <p>
                Saji Rasa ingin hadir di meja-meja itu. Dengan hidangan yang
                akrab dan perhatian pada setiap sajian.
              </p>
              <a href="#menu" className="text-link">
                Pilih sajian untuk momenmu
              </a>
            </div>
          </div>
        </section>
        <section className="how-section section-shell" id="cara-pesan">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Biar kami bantu siapkan</p>
              <h2>
                Rencana makanmu,
                <br />
                selangkah lebih mudah.
              </h2>
            </div>
            <p>
              Dari pilihan menu sampai detail acara,
              <br />
              semuanya dimulai dari sini.
            </p>
          </div>
          <div className="how-grid">
            <div className="how-step">
              <Utensils size={27} />
              <h3>Pilih sajian</h3>
              <p>
                Temukan menu yang cocok dan tentukan jumlah porsi yang kamu
                butuhkan.
              </p>
            </div>
            <div className="how-step">
              <ClipboardList size={27} />
              <h3>Ceritakan rencanamu</h3>
              <p>
                Isi tanggal, lokasi, dan catatan khusus. Lihat estimasi sebelum
                mengirim.
              </p>
            </div>
            <div className="how-step">
              <MessageCircle size={27} />
              <h3>Kami konfirmasi</h3>
              <p>
                Permintaan tersimpan. Saji Rasa akan mengonfirmasi menu, jadwal,
                dan ongkir.
              </p>
            </div>
          </div>
        </section>
        <section className="faq-section section-shell" id="faq">
          <div>
            <p className="eyebrow">Sebelum mulai memesan</p>
            <h2>
              Mungkin ini <br />
              yang kamu <br />
              <em>ingin tahu.</em>
            </h2>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={20} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing-section">
          <div className="section-shell closing-inner">
            <div>
              <p>Untuk momen yang ingin kamu nikmati.</p>
              <h2>
                Soal hidangan,
                <br />
                biar Saji Rasa.
              </h2>
            </div>
            <a href="#menu" className="button cream-button">
              <Utensils size={19} />
              Mulai pilih sajian
            </a>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="section-shell footer-grid">
          <div>
            <a href="#beranda" aria-label="Saji Rasa, beranda">
              <Brand />
            </a>
            <p>Rasa yang gak pernah hilang.</p>
          </div>
          <div>
            <h3>Jelajahi</h3>
            <a href="#menu">Menu & paket</a>
            <a href="#cara-pesan">Cara pesan</a>
            <a href="#tentang">Tentang kami</a>
          </div>
          <div>
            <h3>Mari terhubung</h3>
            {settings.whatsapp ? (
              <a href={contact} target="_blank" rel="noreferrer">
                WhatsApp Saji Rasa
              </a>
            ) : (
              <span>Kontak bisnis akan segera tersedia.</span>
            )}
            <p className="footer-area">
              <MapPin size={15} />
              {settings.serviceArea ||
                "Area pengiriman dikonfirmasi saat pemesanan."}
            </p>
          </div>
        </div>
        <div className="section-shell footer-bottom">
          <span>© {new Date().getFullYear()} Saji Rasa</span>
          <a href="/admin">Kelola menu</a>
          <span>Dibuat untuk rasa yang tinggal.</span>
        </div>
      </footer>
      {cart.length > 0 && !drawer && (
        <button className="floating-cart" onClick={() => setDrawer(true)}>
          <ShoppingBag size={21} />
          <span>
            <strong>{count} porsi pilihanmu</strong>
            <small>{rupiah(total)} estimasi menu</small>
          </span>
          <span>Lihat pesanan</span>
        </button>
      )}
      <div className={`toast ${notice ? "show" : ""}`} aria-live="polite">
        {notice && (
          <>
            <CheckCircle2 size={19} />
            {notice}
          </>
        )}
      </div>
      <OrderDrawer
        open={drawer}
        close={() => setDrawer(false)}
        cart={cart}
        setCart={setCart}
        menus={menus}
        settings={settings}
      />
    </>
  );
}
