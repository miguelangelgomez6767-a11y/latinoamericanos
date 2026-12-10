import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: { token, password, confirm_password: confirmPassword },
      });
      setSuccess(response.message);
    } catch (requestError) {
      setError(requestError.message || "No fue posible cambiar la contraseña.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-amber-50 px-4 py-12">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/30 bg-white shadow-xl">
        <header className="border-b border-amber-500/30 bg-red-950 px-6 py-5 text-center">
          <h1 className="text-2xl font-extrabold text-amber-300">Nueva contraseña</h1>
          <p className="mt-1 text-xs text-amber-100/80">Elige una contraseña segura para tu cuenta.</p>
        </header>
        <div className="space-y-4 p-6">
          {!token && (
            <p className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">
              Falta el enlace de recuperación. Solicita uno nuevo.
            </p>
          )}
          {error && <p className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">{error}</p>}
          {success && <p className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900" role="status">{success}</p>}

          {!success && token && (
            <form onSubmit={submit} className="space-y-4">
              <label className="block text-xs font-bold uppercase text-stone-700">
                Nueva contraseña
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-normal normal-case outline-none focus:border-amber-500"
                />
              </label>
              <label className="block text-xs font-bold uppercase text-stone-700">
                Confirmar contraseña
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-normal normal-case outline-none focus:border-amber-500"
                />
              </label>
              <p className="text-xs text-stone-500">Debe tener mínimo 10 caracteres, una mayúscula, una minúscula y un número.</p>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-red-800 px-4 py-2.5 text-sm font-bold text-amber-200 shadow transition hover:bg-red-700 disabled:opacity-60"
              >
                {submitting ? "Actualizando..." : "Guardar nueva contraseña"}
              </button>
            </form>
          )}
          <div className="border-t border-stone-200 pt-3 text-center">
            <Link to="/login" className="text-sm font-semibold text-red-800 hover:text-amber-700">
              Volver al inicio de sesión
            </Link>
            {!token && (
              <Link to="/recuperar-contrasena" className="ml-4 text-sm font-semibold text-red-800 hover:text-amber-700">
                Solicitar otro enlace
              </Link>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
