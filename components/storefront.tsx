"use client";
import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  Menu as MenuIcon,
  ArrowRight,
  Search,
  CookingPot,
  ReceiptText,
  CheckCircle2,
} from "lucide-react";
import Hero, { title, unit, DishIcon } from "./hero";
import "./storefront.css";
import Consultation from "./consultation";
import Brand from "./brand";
import OrderDrawer from "./order-drawer";
import { seedMenus } from "@/lib/seed";
import {
  categories,
  estimate,
  needsQuote,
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
  ["menu", "Menu & Paket"],
  ["cara-pesan", "Cara Pesan"],
  ["momen", "Kebutuhan"],
  ["faq", "FAQ"],
];
const moments = [
  ["Rumahan", "Makan harian dan arisan", "Makan harian", "15% 0"],
  ["Kantor", "Rapat dan makan siang tim", "Kebutuhan kantor", "85% 0"],
  ["Acara keluarga", "Ulang tahun dan syukuran", "Acara keluarga", "15% 100%"],
  [
    "Seminar & event",
    "Konsumsi peserta dan panitia",
    "Seminar & event",
    "85% 100%",
  ],
];
function menuImage(url: string) {
  return seedMenus.some((item) => item.imageUrl === url)
    ? url.replace(".png", ".webp")
    : url;
}
export default function Storefront() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [occasion, setOccasion] = useState("");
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
  function add(m: MenuItem, qty: number) {
    const current = cart.find((x) => x.menuId === m.id);
    if (
      (current?.quantity || 0) + qty > 5000 ||
      (!current && cart.length >= 30)
    ) {
      setNotice("Batas keranjang 30 menu dan 5.000 porsi per menu.");
      return;
    }
    setCart(
      current
        ? cart.map((x) =>
            x === current ? { ...x, quantity: x.quantity + qty } : x,
          )
        : [...cart, { menuId: m.id, quantity: qty }],
    );
    setDrawer(true);
  }
  function select(category: string) {
    setFilter(category);
    setSearch("");
  }
  const groups = categories
    .map((c) => menus.filter((m) => !m.deletedAt && m.category === c))
    .filter((g) => g.length);
  const visible = groups
    .filter((g) => filter === "Semua" || filter === g[0].category)
    .map((g) =>
      g.filter((m) =>
        [m.name, m.description, title(m.category)]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
      ),
    )
    .filter((g) => g.length);
  const total = estimate(
    cartTotal(cart, menus),
    menus.some((m) => needsQuote(m) && cart.some((x) => x.menuId === m.id)),
  );
  const count = cart.length;
  const contact = {
    whatsapp: settings.whatsapp,
    message: [
      "Halo Saji Rasa, saya ingin berkonsultasi tentang katering untuk " +
        (occasion || "acara saya").toLowerCase() +
        ".",
      "Tanggal dan waktu: ",
      "Lokasi: ",
      "Jumlah tamu: ",
      ...cart.map((item) => {
        const menu = menus.find((m) => m.id === item.menuId);
        return menu ? menu.name + " — " + item.quantity + " " + unit(menu) : "";
      }),
    ].join("\n"),
  };
  return (
    <div className="saji" id="beranda">
      <header className="wrap mast">
        <a href="#beranda" aria-label="Saji Rasa">
          <Brand />
        </a>
        <nav className={mobileNav ? "expanded" : ""} id="navigation">
          {sections.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={() => setMobileNav(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          className="basket"
          aria-label={"Keranjang (" + count + ")"}
          onClick={() => {
            setMobileNav(false);
            setDrawer(true);
          }}
        >
          <span className="wide">Keranjang ({count})</span>
          <span className="narrow">
            <ShoppingBag size={18} />
            {count}
          </span>
        </button>
        <button
          className="toggle"
          aria-label="Menu navigasi"
          aria-expanded={mobileNav}
          aria-controls="navigation"
          onClick={() => setMobileNav(!mobileNav)}
        >
          {mobileNav ? <X /> : <MenuIcon />}
        </button>
      </header>
      <main onClick={() => setMobileNav(false)}>
        <Hero groups={groups} select={select} contact={contact} />
        <section id="momen" className="wrap block">
          <h2>Katering untuk setiap kesempatan</h2>
          <div className="moments">
            {moments.map(([label, desc, value, pos]) => (
              <a
                key={label}
                href="#menu"
                onClick={() => {
                  setOccasion(value);
                  select("Semua");
                }}
              >
                <span style={{ backgroundPosition: pos }} />
                <h3>
                  <strong className="wide">{label}</strong>
                  <strong className="narrow">{label === "Acara keluarga" ? "Keluarga" : label === "Seminar & event" ? "Seminar" : label}</strong>
                  <ArrowRight />
                </h3>
                {desc}
              </a>
            ))}
          </div>
          <small>Ilustrasi suasana acara</small>
        </section>
        <section id="menu">
          <div className="wrap block">
            <div className="filters">
              <h2>Menu &amp; Paket</h2>
              <div>
                {["Semua", ...groups.map((g) => g[0].category)].map((c) => (
                  <button
                    key={c}
                    aria-pressed={filter === c}
                    onClick={() => select(c)}
                  >
                    {title(c)}
                  </button>
                ))}
              </div>
              <button
                aria-label="Cari menu"
                aria-expanded={searchOpen}
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  setSearch("");
                }}
              >
                <Search size={18} />
              </button>
            </div>
            {searchOpen && (
              <input
                className="lookup"
                type="search"
                placeholder="Cari menu atau lauk"
                aria-label="Cari menu atau lauk"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            )}
            <p>
              Pilih satu atau beberapa paket untuk {occasion || "pesananmu"}.
              {occasion && (
                <button className="clear" onClick={() => setOccasion("")}>
                  Reset
                </button>
              )}
            </p>
            {catalogError && (
              <p role="alert">
                {catalogError} <button onClick={load}>Coba lagi</button>
              </p>
            )}
            <div className="packages">
              {visible.map((group) => (
                <Package key={group[0].category} group={group} add={add} />
              ))}
            </div>
            {!visible.length && (
              <div className="empty-state">
                Menu tidak ditemukan.
                <button className="pill" onClick={() => select("Semua")}>
                  Lihat semua menu
                </button>
              </div>
            )}
            <small>
              {menus.some((m) => m.isDemo) && "Menu dan harga contoh. "}Estimasi
              belum termasuk ongkos kirim.
            </small>
          </div>
        </section>
        <section id="tentang">
          <div className="wrap reasons">
            <img
              src="/assets/dapur.webp"
              alt="Lauk dan sayur ditata dalam nasi box"
              loading="lazy"
            />
            <div>
              <h2>Kenapa Saji Rasa?</h2>
              <article>
                <DishIcon category="Nasi kotak" />
                <div>
                  <h3>Gabungkan beberapa menu</h3>Pesan nasi box, tumpeng, dan
                  snack box sekaligus.
                </div>
              </article>
              <article>
                <CookingPot />
                <div>
                  <h3>Sampaikan pilihan lauk</h3>Tulis lauk favorit atau
                  pantangan di catatan pesanan.
                </div>
              </article>
              <article>
                <ReceiptText />
                <div>
                  <h3>Cek biaya sebelum memesan</h3>Lihat estimasi biaya nasi
                  box dan snack box di keranjang.
                </div>
              </article>
            </div>
          </div>
        </section>
        <section className="wrap" id="cara-pesan">
          <h2>Cara pesan</h2>
          <div className="steps">
            <article>
              <h3>01　Pilih paket</h3>Tentukan jumlah box atau tamu, lalu
              tambahkan pilihanmu ke keranjang.
            </article>
            <article>
              <h3>02　Lengkapi detail</h3>Masukkan tanggal, waktu, alamat, dan
              permintaan khusus.
            </article>
            <article>
              <h3>03　Konfirmasi via WhatsApp</h3>Tinjau ringkasan dan sepakati
              menu, harga tumpeng, serta ongkir dengan tim kami.
            </article>
          </div>
        </section>
        <section className="wrap block questions" id="faq">
          <h2>Pertanyaan umum</h2>
          <div>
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
        <section className="outro">
          <div className="wrap">
            <h2>
              Soal hidangan,
              <br />
              biar Saji Rasa.
            </h2>
            <Consultation className="pill" contact={contact}>
              Konsultasi WhatsApp <ArrowRight />
            </Consultation>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div>
            <a href="#beranda" aria-label="Saji Rasa">
              <Brand light />
            </a>
            <p>Rasa yang gak pernah hilang.</p>
          </div>
          <div>
            <b>Jelajahi</b>
            <a href="#menu">Menu &amp; paket</a>
            <a href="#cara-pesan">Cara pesan</a>
            <a href="#tentang">Tentang kami</a>
          </div>
          <div>
            <b>Mari terhubung</b>
            {settings.whatsapp ? (
              <a href={"https://wa.me/" + settings.whatsapp}>
                WhatsApp Saji Rasa
              </a>
            ) : (
              <p>Kontak bisnis akan segera tersedia.</p>
            )}
            <p>
              {settings.serviceArea ||
                "Area pengiriman dikonfirmasi saat pemesanan."}
            </p>
          </div>
          <p>© {new Date().getFullYear()} Saji Rasa</p>
          <a href="/admin">Kelola menu</a>
        </div>
      </footer>
      {!!cart.length && !drawer && (
        <button className="floating-cart" onClick={() => setDrawer(true)}>
          <ShoppingBag />
          <span>
            <strong>{cart.length} pilihan menu</strong>
            <small>{total}</small>
          </span>
          <span>Lihat pesanan</span>
        </button>
      )}
      <div className={"toast " + (notice ? "show" : "")} aria-live="polite">
        {notice && (
          <>
            <CheckCircle2 size={19} />
            {notice}
          </>
        )}
      </div>
      {drawer&&<OrderDrawer
        close={() => setDrawer(false)}
        cart={cart}
        setCart={setCart}
        menus={menus}
        settings={settings}
        occasion={occasion}
      />}
    </div>
  );
}
function Package({
  group,
  add,
}: {
  group: MenuItem[];
  add: (m: MenuItem, n: number) => void;
}) {
  const [id, choose] = useState("");
  const m =
    group.find((x) => x.id === id) ||
    group.find((x) => x.available) ||
    group[0];
  return (
    <article className="dish">
      <img loading="lazy" src={menuImage(m.imageUrl)} alt={m.name} />
      <div>
        <h3>{title(m.category)}</h3>
        {group.length > 1 ? (
          <select
            aria-label={"Paket " + title(m.category)}
            value={m.id}
            onChange={(e) => choose(e.target.value)}
          >
            {group.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
                {x.available ? "" : " (habis)"}
              </option>
            ))}
          </select>
        ) : (
          <b>{m.name}</b>
        )}
        <p>{m.description}</p>
        <div className="pricing">
          <h4>
            {needsQuote(m)
              ? "Harga sesuai pesanan"
              : rupiah(m.price) + " / " + unit(m)}
          </h4>
          <small>
            {needsQuote(m)
              ? "Masukkan jumlah tamu"
              : "Minimal " + m.minQty + " " + unit(m)}
          </small>
        </div>
        <Quantity key={m.id} menu={m} add={add} />
      </div>
    </article>
  );
}
function Quantity({
  menu: m,
  add,
}: {
  menu: MenuItem;
  add: (m: MenuItem, n: number) => void;
}) {
  const [amount, set] = useState(String(m.minQty));
  const n = Number(amount);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        add(m, n);
      }}
    >
      <div className="quantity-control">
        <button
          type="button"
          aria-label={"Kurangi " + m.name}
          disabled={n <= m.minQty}
          onClick={() => set(String(n - 1))}
        >
          <Minus size={16} />
        </button>
        <input
          aria-label={"Jumlah " + unit(m) + " " + m.name}
          type="number"
          inputMode="numeric"
          required
          min={m.minQty}
          max={5000}
          value={amount}
          onChange={(e) => set(e.target.value)}
        />
        <button
          type="button"
          aria-label={"Tambah satu " + m.name}
          disabled={n >= 5000}
          onClick={() => set(String(Math.max(n + 1, m.minQty)))}
        >
          <Plus size={16} />
        </button>
      </div>
      <button className="pill" disabled={!m.available}>
        {m.available ? "Tambah" : "Habis"}
      </button>
    </form>
  );
}
