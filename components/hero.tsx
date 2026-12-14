import { ArrowRight, ChefHat, ClipboardList } from "lucide-react";

function Seal() {
  return (
    <svg className="seal" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="seal-top" d="M18 60a42 42 0 0 1 84 0" />
        <path id="seal-bottom" d="M10 60a50 50 0 0 0 100 0" />
      </defs>
      <circle cx="60" cy="60" r="55" fill="currentColor" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle
          key={i}
          cx="60"
          cy="9"
          r="8.8"
          transform={`rotate(${15 * i} 60 60)`}
          fill="currentColor"
        />
      ))}
      <g
        fill="var(--forest-dark)"
        textAnchor="middle"
        fontSize="11"
        letterSpacing="1.6"
        fontWeight="800"
      >
        <text>
          <textPath href="#seal-top" startOffset="50%">
            DARI DAPUR
          </textPath>
        </text>
        <text>
          <textPath href="#seal-bottom" startOffset="50%">
            SAJI RASA
          </textPath>
        </text>
        <path d="m14 55 2 4 4 1-4 2-2 4-2-4-4-2 4-1zM106 55l2 4 4 1-4 2-2 4-2-4-4-2 4-1z" />
      </g>
      <g
        stroke="var(--forest-dark)"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M31 59h58q-3 16-21 22H52Q34 75 31 59ZM49 85h22M49 52c5-6-7-9 0-16M60 52c7-8-9-12 1-23M71 52c5-6-7-9 1-16" />
      </g>
    </svg>
  );
}

export function Rays() {
  return (
    <svg
      className="rays"
      viewBox="0 0 60 54"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 32Q7 -3 15 2T3 32M15 39Q44 0 49 9T15 39M23 49Q60 32 59 42T23 49" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="beranda" className="intro">
      <div className="section-shell intro-inner">
        <div className="intro-copy">
          <p className="intro-kicker">
            <ChefHat size={23} />
            Katering Nusantara
          </p>
          <h1>
            Rasa yang gak
            <br />
            pernah{" "}
            <em>
              hilang.
              <svg aria-hidden="true" viewBox="0 0 250 20" fill="currentColor">
                <path d="M1 16Q92 -9 245 6Q252 7 245 10C150 7 89 9 5 20Q0 20 1 16" />
              </svg>
            </em>
          </h1>
          <p className="intro-text">
            Dari makan siang di kantor sampai kumpul keluarga, nikmati masakan
            rumahan khas Indonesia bersama Saji Rasa.
          </p>
          <div className="intro-actions">
            <a href="#menu" className="button">
              Lihat Menu <ArrowRight size={20} />
            </a>
            <a href="#cara-pesan" className="button">
              <ClipboardList size={19} />
              Cara Pesan
            </a>
          </div>
        </div>
        <div className="platter">
          <img
            src="/assets/ayam-bakar.webp"
            width="1254"
            height="1254"
            fetchPriority="high"
            alt="Ilustrasi ayam bakar dengan nasi, sambal, tempe, dan lalapan di atas daun pisang"
          />
          <Rays />
          <Seal />
        </div>
      </div>
    </section>
  );
}
