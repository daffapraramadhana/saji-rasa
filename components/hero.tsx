import Consultation, { type Contact } from "./consultation";
import { ArrowRight, Utensils } from "lucide-react";
import { needsQuote, rupiah, type MenuItem } from "@/lib/domain";

const art: Record<string, string> = {
  "Nasi kotak":
    "M4 29L13 14H41L50 29L46 43H8ZM5 29H49M13 14L10 5H44L41 14M12 27a8 8 0 0 1 16 0M31 21h9l4 6M16 35H38",
  Tumpeng:
    "M3 38H51L46 44H8ZM12 37L27 6L42 37M20 22L24 25L27 22L30 25L34 22M5 37Q8 27 14 31M40 31Q45 27 49 37M6 19H14M10 15V23M40 11H48M44 7V15",
  "Snack box":
    "M4 26L26 14L50 24V36L28 48L4 37ZM4 26L28 37L50 24M28 37V48M14 31V21L27 13L40 19V29M20 33V25L34 17M15 22L27 28L40 20M27 28V36",
};
export const title = (name: string) =>
  name === "Nasi kotak"
    ? "Nasi Box"
    : name === "Snack box"
      ? "Snack Box"
      : name;
export const unit = (m: MenuItem) =>
  needsQuote(m)
    ? "tamu"
    : m.category === "Nasi kotak" || m.category === "Snack box"
      ? "box"
      : "porsi";
export function DishIcon({ category }: { category: string }) {
  return art[category] ? (
    <svg
      aria-hidden="true"
      width="54"
      height="54"
      viewBox="0 0 54 54"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
    >
      <path d={art[category]} />
    </svg>
  ) : (
    <Utensils />
  );
}
export default function Hero({
  groups,
  select,
  contact,
}: {
  groups: MenuItem[][];
  select: (name: string) => void;
  contact: Contact;
}) {
  const shortcuts = groups.slice(0, 3);
  return (
    <section className="welcome">
      <div className="wrap lead">
        <div>
          <h1>
            Rasa yang <br className="wide" />
            gak <br className="narrow" />
            pernah <br className="wide" />
            hilang.
          </h1>
          <p>
            Nasi box, tumpeng, dan snack box{" "}
            <span className="wide">
              khas Indonesia untuk makan di rumah, rapat kantor, dan perayaan
              bersama keluarga.
            </span>
            <span className="narrow">
              untuk keluarga, rapat kantor, dan acara spesial.
            </span>
          </p>
          <div className="actions">
            <a className="pill" href="#menu" onClick={() => select("Semua")}>
              Jelajahi menu <ArrowRight />
            </a>
            <Consultation className="consult" contact={contact}>
              Konsultasi <span className="wide">WhatsApp</span>
              <span className="narrow">WA</span>
            </Consultation>
          </div>
        </div>
        <img
          src="/assets/sajian.webp"
          fetchPriority="high"
          alt="Tumpeng nasi kuning, nasi box ayam bakar dan snack box"
          width="1254"
          height="1254"
        />
      </div>
      {!!shortcuts.length && (
        <div className="ribbon">
          <div className="wrap">
            {shortcuts.some((g) => g.some((m) => m.isDemo)) && (
              <small>Harga contoh</small>
            )}
            <div>
              {shortcuts.map((g) => {
                const available = g.filter((m) => m.available);
                const m = available.reduce(
                  (best, x) => (x.price < best.price ? x : best),
                  available[0] || g[0],
                );
                return (
                  <a
                    href="#menu"
                    key={m.category}
                    onClick={() => select(m.category)}
                  >
                    <DishIcon category={m.category} />
                    <div>
                      <strong>{title(m.category)}</strong>
                      <span>
                        {!available.length
                          ? "Belum tersedia"
                          : needsQuote(m)
                            ? "Harga sesuai jumlah tamu"
                            : (available.length > 1 ? "Mulai " : "") +
                              rupiah(m.price) +
                              " · Min. " +
                              m.minQty +
                              " " +
                              unit(m)}
                      </span>
                    </div>
                    <ArrowRight />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
