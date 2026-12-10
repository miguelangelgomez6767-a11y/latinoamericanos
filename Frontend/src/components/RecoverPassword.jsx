import { useState } from "react";
import { apiRequest } from "../services/api";

export default function RecoverPassword({ onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [developmentResetUrl, setDevelopmentResetUrl] = useState("");

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const getValidationError = () => {
    if (!email.trim()) return "El correo electrónico es obligatorio.";
    if (email.trim().length > 150) return "El correo no puede superar 150 caracteres.";
    if (!isValidEmail) return "Ingresa un formato de correo electrónico válido.";
    return "";
  };

  const validationError = getValidationError();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    setErrorMsg("");
    setSuccessMsg("");
    setDevelopmentResetUrl("");

    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest("/auth/recover-password", {
        method: "POST",
        body: { email: email.trim().toLowerCase() },
      });
      setSuccessMsg(
        response.message ||
          "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña."
      );
      setDevelopmentResetUrl(response.development_reset_url || "");
    } catch (err) {
      setErrorMsg(err.message || "No fue posible procesar la solicitud de recuperación.");
    } finally {
      setLoading(false);
    }
  };

  const inputBorderClass =
    !touched && !email
      ? "border-stone-300 focus:border-amber-500"
      : validationError
      ? "border-red-500 ring-1 ring-red-500"
      : "border-emerald-600 ring-1 ring-emerald-600";

  return (
    <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-amber-500/30 overflow-hidden">
      <div className="bg-red-950 px-6 py-5 text-center border-b border-amber-500/30">
        <h2 className="text-2xl font-extrabold text-amber-300">Recuperar contraseña</h2>
        <p className="mt-1 text-xs text-amber-100/80">
          Ingresa tu correo electrónico registrado para enviarte instrucciones
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
        {errorMsg && (
          <div className="rounded-lg bg-red-100 border border-red-400 text-red-800 px-3.5 py-2.5 text-sm">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-lg bg-emerald-100 border border-emerald-400 text-emerald-900 px-3.5 py-2.5 text-sm font-medium">
            {successMsg}
            {developmentResetUrl && (
              <a
                href={developmentResetUrl}
                className="mt-2 block break-all font-bold underline"
              >
                Abrir enlace local de recuperación
              </a>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="recover-email"
            className="block text-xs font-bold uppercase text-stone-700 mb-1"
          >
            Correo electrónico *
          </label>
          <input
            id="recover-email"
            type="email"
            maxLength={150}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value.slice(0, 150));
              setTouched(true);
              setErrorMsg("");
            }}
            onBlur={() => setTouched(true)}
            placeholder="usuario@correo.com"
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${inputBorderClass}`}
          />
          {touched && validationError && (
            <p className="mt-1 text-xs text-red-600 font-medium">{validationError}</p>
          )}
          {touched && !validationError && (
            <p className="mt-1 text-xs text-emerald-700 font-medium">✓ Formato de correo válido</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-lg text-sm font-bold bg-red-800 hover:bg-red-700 disabled:opacity-60 text-amber-200 shadow transition cursor-pointer"
        >
          {loading ? "Enviando solicitud..." : "Recuperar contraseña"}
        </button>

        {onBackToLogin && (
          <div className="pt-2 text-center border-t border-stone-200">
            <button
              type="button"
              onClick={onBackToLogin}
              className="text-sm font-semibold text-red-800 hover:text-amber-700 transition cursor-pointer"
            >
              ← Regresar al inicio de sesión
            </button>
          </div>
        )}
      </form>
    </div>
  );
}