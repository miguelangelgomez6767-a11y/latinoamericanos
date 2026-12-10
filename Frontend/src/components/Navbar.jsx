import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="h-10 w-10 shrink-0"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="22" fill="#991b1b" stroke="#d97706" strokeWidth="2.5" />
        <path
          d="M14 27c2.5 5.5 7.5 8 10 8s7.5-2.5 10-8H14z"
          fill="#fffbeb"
        />
        <path
          d="M18 19c0-2.5 2-4 2-6M24 18c0-2.5 2-4 2-6M30 19c0-2.5 2-4 2-6"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div className="leading-tight">
        <span className="block text-lg font-extrabold tracking-wide text-amber-300">
          LATINOAMERICANOS
        </span>
        <span className="block text-[11px] font-medium text-amber-100/80">
          Sabor de Nuestra Tierra
        </span>
      </div>
    </div>
  );
}

function CartIcon({ count }) {
  return (
    <span className="relative inline-flex items-center" aria-label={`Carrito de compras, ${count} productos`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <circle cx="9" cy="20" r="1" />
        <circle cx="19" cy="20" r="1" />
        <path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20 8H6" />
      </svg>
      <span className="ml-1 min-w-4 text-center text-xs font-bold">{count}</span>
    </span>
  );
}

export default function Navbar({ usuario, onLogout, cartCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
      isActive
        ? "bg-amber-500 text-stone-950"
        : "text-amber-50 hover:bg-red-900 hover:text-amber-300"
    }`;

  const handleLogoutClick = () => {
    setMenuOpen(false);
    if (onLogout) {
      onLogout();
    }
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-red-950/95 backdrop-blur border-b border-amber-500/30 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" onClick={() => setMenuOpen(false)}>
            <BrandLogo />
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden lg:flex items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Inicio
            </NavLink>
            <NavLink to="/catalogo" className={navLinkClass}>
              Catálogo
            </NavLink>
            <NavLink to="/servicios" className={navLinkClass}>
              Servicios
            </NavLink>
            <NavLink to="/carrito" className={navLinkClass}>
              <CartIcon count={cartCount} />
            </NavLink>
            <NavLink to="/quienes-somos" className={navLinkClass}>
              ¿Quiénes Somos?
            </NavLink>
            <NavLink to="/contacto" className={navLinkClass}>
              Contacto
            </NavLink>

            {usuario && (
              <NavLink
                to={
                  usuario.rol_nombre?.toLowerCase() === "cliente"
                    ? "/mi-cuenta"
                    : usuario.rol_nombre?.toLowerCase() === "empleado"
                      ? "/empleado"
                      : "/admin"
                }
                className={navLinkClass}
              >
                {usuario.rol_nombre?.toLowerCase() === "cliente"
                  ? "Mi página"
                  : usuario.rol_nombre?.toLowerCase() === "empleado"
                    ? "Panel de empleado"
                    : "Panel de administrador"}
              </NavLink>
            )}
          </nav>

          {/* Acciones de sesión Desktop */}
          <div className="hidden lg:flex items-center gap-3">
            {usuario ? (
              <>
                <span className="text-xs text-amber-200 bg-red-900/80 px-3 py-1.5 rounded-full border border-amber-500/30">
                  {usuario.nombre} · <strong>{usuario.rol_nombre || "Usuario"}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-amber-100 border border-amber-500/30 transition cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 transition shadow"
              >
                Iniciar sesión
              </Link>
            )}
          </div>

          {/* Botón hamburguesa Móvil */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-amber-100 hover:bg-red-900 focus:outline-none"
            aria-label="Abrir menú principal"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Menú desplegable Móvil */}
      {menuOpen && (
        <div className="lg:hidden bg-red-950 border-t border-amber-500/20 px-4 py-4 space-y-2">
          <div className="flex flex-col space-y-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Inicio
            </NavLink>
            <NavLink to="/catalogo" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Catálogo
            </NavLink>
            <NavLink to="/servicios" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Servicios
            </NavLink>
            <NavLink to="/carrito" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              <CartIcon count={cartCount} />
            </NavLink>
            <NavLink to="/quienes-somos" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              ¿Quiénes Somos?
            </NavLink>
            <NavLink to="/contacto" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Contacto
            </NavLink>
            {usuario && (
              <NavLink
                to={
                  usuario.rol_nombre?.toLowerCase() === "cliente"
                    ? "/mi-cuenta"
                    : usuario.rol_nombre?.toLowerCase() === "empleado"
                      ? "/empleado"
                      : "/admin"
                }
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {usuario.rol_nombre?.toLowerCase() === "cliente"
                  ? "Mi página"
                  : usuario.rol_nombre?.toLowerCase() === "empleado"
                    ? "Panel de empleado"
                    : "Panel de administrador"}
              </NavLink>
            )}
          </div>

          <div className="pt-3 border-t border-amber-500/20 flex flex-col gap-2">
            {usuario ? (
              <>
                <div className="text-xs text-amber-200 px-1">
                  Sesión activa: <strong>{usuario.nombre} {usuario.apellido}</strong> ({usuario.rol_nombre})
                </div>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full py-2 px-4 rounded-lg text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-amber-100 text-center"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="w-full py-2 px-4 rounded-lg text-sm font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 text-center"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}