import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RecoverPassword from "../components/RecoverPassword";
import RegisterModal from "../components/RegisterModal";
import { apiRequest } from "../services/api";

function validateLoginForm(email, password) {
  const validationErrors = {};
  if (!email.trim()) {
    validationErrors.email = "El correo electrónico es obligatorio.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    validationErrors.email = "Ingresa un correo electrónico válido.";
  } else if (email.trim().length > 150) {
    validationErrors.email = "El correo no puede superar 150 caracteres.";
  }

  if (!password) {
    validationErrors.password = "La contraseña es obligatoria.";
  } else if (password.length < 8) {
    validationErrors.password = "La contraseña debe tener al menos 8 caracteres.";
  } else if (password.length > 128) {
    validationErrors.password = "La contraseña no puede superar 128 caracteres.";
  }

  return validationErrors;
}

export default function Login({ onLoginSuccess, initialRecover = false }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recordarme, setRecordarme] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const errors = validateLoginForm(email, password);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showRecoverView, setShowRecoverView] = useState(initialRecover);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setServerError("");

    if (Object.keys(errors).length > 0) {
      setServerError("Verifica los campos marcados antes de continuar.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: {
          email: email.trim().toLowerCase(),
          password,
          recordarme,
        },
      });

      const storage = recordarme ? localStorage : sessionStorage;
      storage.setItem("token", data.access_token);
      storage.setItem("usuario", JSON.stringify(data.usuario));

      if (onLoginSuccess) {
        onLoginSuccess(data.usuario);
      }

      const roleName = (data.usuario.rol_nombre || "").toLowerCase();
      if (roleName === "administrador") {
        navigate("/admin");
      } else if (roleName === "empleado") {
        navigate("/empleado");
      } else {
        navigate("/mi-cuenta");
      }
    } catch (err) {
      setServerError(err.message || "Credenciales incorrectas.");
    } finally {
      setLoading(false);
    }
  };

  const getFieldClass = (field, value) => {
    const base =
      "w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition bg-white text-stone-900";
    if (!touched[field] && !value) return `${base} border-stone-300 focus:border-amber-500`;
    if (errors[field]) return `${base} border-red-500 ring-1 ring-red-500`;
    return `${base} border-emerald-600 ring-1 ring-emerald-600`;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-amber-50">
      {showRecoverView ? (
        <RecoverPassword onBackToLogin={() => setShowRecoverView(false)} />
      ) : (
        <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-amber-500/30 overflow-hidden">
          <div className="bg-red-950 px-6 py-6 text-center border-b border-amber-500/30">
            <h1 className="text-2xl font-extrabold text-amber-300">Iniciar sesión</h1>
            <p className="mt-1 text-xs text-amber-100/80">
              Accede a tu cuenta de Latinoamericanos
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
            {serverError && (
              <div className="rounded-lg bg-red-100 border border-red-400 text-red-800 px-3.5 py-2.5 text-sm font-medium">
                {serverError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Correo electrónico *
              </label>
              <input
                type="email"
                maxLength={150}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value.slice(0, 150));
                  setTouched((prev) => ({ ...prev, email: true }));
                  setServerError("");
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                placeholder="correo@ejemplo.com"
                className={getFieldClass("email", email)}
              />
              {touched.email && errors.email && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Contraseña *
              </label>
              <input
                type="password"
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value.slice(0, 128));
                  setTouched((prev) => ({ ...prev, password: true }));
                  setServerError("");
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                placeholder="••••••••••"
                className={getFieldClass("password", password)}
              />
              {touched.password && errors.password && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recordarme}
                  onChange={(e) => setRecordarme(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 text-red-800 focus:ring-amber-500"
                />
                <span>Recordarme</span>
              </label>

              <button
                type="button"
                onClick={() => setShowRecoverView(true)}
                className="font-semibold text-red-800 hover:text-amber-700 transition cursor-pointer"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-bold bg-red-800 hover:bg-red-700 disabled:opacity-60 text-amber-200 shadow transition cursor-pointer"
            >
              {loading ? "Validando credenciales..." : "Iniciar sesión"}
            </button>

            <div className="pt-3 border-t border-stone-200 text-center text-sm text-stone-600">
              ¿Aún no tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => setShowRegisterModal(true)}
                className="font-bold text-red-800 hover:text-amber-700 underline transition cursor-pointer"
              >
                Crear una cuenta
              </button>
            </div>
          </form>
        </div>
      )}

      {showRegisterModal && (
        <RegisterModal
          onClose={() => setShowRegisterModal(false)}
          onSuccessRegister={(registeredEmail) => {
            setEmail(registeredEmail);
            setPassword("");
            setShowRecoverView(false);
          }}
        />
      )}
    </div>
  );
}