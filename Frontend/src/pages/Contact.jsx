import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { isValidPersonName } from "../validation";

const INITIAL_FORM = {
  nombre: "",
  email: "",
  telefono: "",
  asunto: "",
  mensaje: "",
};

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    asunto: searchParams.get("asunto") || "",
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setConfirmation(null);

    if (!isValidPersonName(form.nombre)) {
      setError("Ingresa un nombre válido: solo letras, espacios, guiones o apóstrofos.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest("/contacto", {
        method: "POST",
        body: {
          ...form,
          nombre: form.nombre.trim(),
          email: form.email.trim().toLowerCase(),
          telefono: form.telefono.trim() || null,
          asunto: form.asunto.trim(),
          mensaje: form.mensaje.trim(),
        },
      });
      setConfirmation(result);
      setForm(INITIAL_FORM);
    } catch (requestError) {
      setError(requestError.message || "No fue posible guardar tu mensaje.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-200";

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 rounded-3xl bg-gradient-to-br from-red-950 via-red-900 to-stone-900 px-6 py-10 text-amber-50 shadow-xl sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
          Estamos para ayudarte
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Contacto</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-amber-50/80 sm:text-base">
          Envíanos tu consulta. Guardaremos el mensaje para que nuestro equipo pueda responderte.
        </p>
      </header>

      <div className="grid gap-6">
        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-lg sm:p-8">
          <h2 className="text-xl font-bold text-red-950">Escríbenos</h2>
          <p className="mt-1 text-sm text-stone-600">
            Los campos marcados son obligatorios. Recibirás una confirmación al guardar.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}
          {confirmation && (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              <p className="font-bold">{confirmation.message}</p>
              <p className="mt-1">Número de confirmación: #{confirmation.id}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-semibold text-stone-700">
                Nombre
                <input
                  className={inputClass}
                  name="nombre"
                  value={form.nombre}
                  onChange={(event) => setForm({ ...form, nombre: event.target.value })}
                  minLength={2}
                  maxLength={100}
                  required
                  autoComplete="name"
                />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-stone-700">
                Correo electrónico
                <input
                  className={inputClass}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  maxLength={150}
                  required
                  autoComplete="email"
                />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-stone-700 sm:col-span-2">
                Teléfono <span className="font-normal text-stone-500">(opcional)</span>
                <input
                  className={inputClass}
                  type="tel"
                  name="telefono"
                  value={form.telefono}
                  onChange={(event) => setForm({ ...form, telefono: event.target.value })}
                  minLength={7}
                  maxLength={25}
                  autoComplete="tel"
                />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-stone-700 sm:col-span-2">
                Asunto
                <input
                  className={inputClass}
                  name="asunto"
                  value={form.asunto}
                  onChange={(event) => setForm({ ...form, asunto: event.target.value })}
                  minLength={2}
                  maxLength={150}
                  required
                />
              </label>
            </div>
            <label className="block space-y-1.5 text-sm font-semibold text-stone-700">
              Mensaje
              <textarea
                className={inputClass}
                name="mensaje"
                value={form.mensaje}
                onChange={(event) => setForm({ ...form, mensaje: event.target.value })}
                minLength={10}
                maxLength={200}
                rows={5}
                required
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-stone-500">{form.mensaje.length}/200 caracteres</span>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-red-900 px-6 py-3 text-sm font-bold text-amber-100 shadow transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Enviando..." : "Enviar mensaje"}
              </button>
            </div>
          </form>
        </section>

      </div>
    </main>
  );
}
