import { Link } from "react-router-dom";

function FooterLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="h-10 w-10 shrink-0"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="22" fill="#991b1b" stroke="#d97706" strokeWidth="2.5" />
        <path d="M14 27c2.5 5.5 7.5 8 10 8s7.5-2.5 10-8H14z" fill="#fffbeb" />
        <path
          d="M18 19c0-2.5 2-4 2-6M24 18c0-2.5 2-4 2-6M30 19c0-2.5 2-4 2-6"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div>
        <span className="block text-lg font-extrabold tracking-wide text-amber-300">
          LATINOAMERICANOS
        </span>
        <span className="block text-xs text-amber-100/80">
          Gastronomía y tradición de América Latina
        </span>
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-amber-50 border-t-4 border-amber-500 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-stone-800">
          {/* Columna 1: Identidad y Redes Sociales */}
          <div className="space-y-4">
            <FooterLogo />
            <p className="text-sm text-stone-300 leading-relaxed">
              Celebramos los sabores auténticos de Colombia, México, Perú, Argentina, Brasil y toda
              Latinoamérica en cada plato.
            </p>
            <div className="pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                Síguenos en redes
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="h-9 w-9 rounded-full bg-stone-800 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center text-xs font-bold transition"
                >
                  FB
                </a>
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="h-9 w-9 rounded-full bg-stone-800 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center text-xs font-bold transition"
                >
                  IG
                </a>
                <a
                  href="https://www.tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok"
                  className="h-9 w-9 rounded-full bg-stone-800 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center text-xs font-bold transition"
                >
                  TT
                </a>
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="h-9 w-9 rounded-full bg-stone-800 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center text-xs font-bold transition"
                >
                  YT
                </a>
              </div>
            </div>
          </div>

          {/* Columna 2: Enlaces Internos */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-4">
              Enlaces directos
            </h3>
            <ul className="space-y-2.5 text-sm text-stone-300">
              <li>
                <Link to="/" className="hover:text-amber-300 transition">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/quienes-somos" className="hover:text-amber-300 transition">
                  ¿Quiénes Somos?
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-amber-300 transition">
                  Contacto
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-amber-300 transition">
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link to="/recuperar-contrasena" className="hover:text-amber-300 transition">
                  Recuperar contraseña
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Información de Contacto */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-4">
              Contacto
            </h3>
            <ul className="space-y-3 text-sm text-stone-300">
              <li>
                <span className="block text-xs text-amber-300/80 font-semibold">Dirección</span>
                Carrera 43A # 14-27, Zona Gastronómica
              </li>
              <li>
                <iframe
                  title="Mapa de Google Maps: Bello, Antioquia"
                  src="https://www.google.com/maps?q=6.3367288,-75.5595887&z=14&output=embed"
                  className="h-48 w-full rounded-xl border border-amber-500/30"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </li>
              <li>
                <span className="block text-xs text-amber-300/80 font-semibold">Teléfono</span>
                <a href="tel:+573001234567" className="hover:text-amber-300 transition">
                  +57 300 123 4567
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}