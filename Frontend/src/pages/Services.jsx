import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ServiceCard from "../components/ServiceCard";
import useApiResource from "../hooks/useApiResource";
import { apiRequest } from "../services/api";
import { getDishImage } from "../services/catalog";

export default function Services() {
  const [selectedService, setSelectedService] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [form, setForm] = useState({
    nombre_contacto: "",
    email: "",
    telefono: "",
    fecha_evento: "",
    numero_personas: "",
    mensaje: "",
  });
  const { data, loading, error: catalogError } = useApiResource("/servicios", {
    initialData: [],
    fallbackError: "No fue posible cargar los servicios.",
  });
  const services = useMemo(
    () => data.map((service) => ({ ...service, image: getDishImage({ imagen_url: service.imagen_url }) })),
    [data]
  );

  const openRequest = (service) => {
    setSelectedService(service);
    setConfirmation("");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiRequest(`/servicios/${selectedService.id}/solicitudes`, {
        method: "POST",
        body: {
          ...form,
          fecha_evento: form.fecha_evento ? new Date(`${form.fecha_evento}T12:00:00`).toISOString() : null,
          numero_personas: form.numero_personas ? Number(form.numero_personas) : null,
        },
      });
      setConfirmation("Tu solicitud fue registrada. El equipo se comunicará contigo para confirmar la cotización.");
      setForm({ nombre_contacto: "", email: "", telefono: "", fecha_evento: "", numero_personas: "", mensaje: "" });
    } catch (requestError) {
      setError(requestError.message || "No fue posible registrar la solicitud.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-3xl bg-gradient-to-br from-red-950 via-red-900 to-stone-900 px-6 py-10 text-amber-50 shadow-xl sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Más que una comida</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Servicios gastronómicos</h1>
        <p className="mt-3 max-w-2xl text-amber-50/80">Creamos propuestas para compartir la diversidad de la cocina latinoamericana.</p>
      </header>
      {loading && <p className="mt-8 text-sm text-stone-600" role="status">Cargando servicios...</p>}
      {catalogError && (
        <p className="mt-8 rounded-xl border border-red-300 bg-red-50 p-5 text-red-800" role="alert">
          {catalogError}
        </p>
      )}
      <section className="mt-8 grid gap-6 lg:grid-cols-3" aria-label="Servicios disponibles">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} onRequest={openRequest} />
        ))}
      </section>
      {!loading && !catalogError && services.length === 0 && (
        <p className="mt-8 rounded-xl bg-white p-6 text-center text-stone-600 shadow">
          Actualmente no hay servicios disponibles.
        </p>
      )}

      {selectedService && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-stone-950/70 p-4" role="dialog" aria-modal="true" aria-labelledby="service-request-title">
          <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Solicitud de servicio</p>
                <h2 id="service-request-title" className="mt-1 text-2xl font-extrabold text-red-950">{selectedService.nombre}</h2>
              </div>
              <button type="button" onClick={() => setSelectedService(null)} aria-label="Cerrar formulario" className="text-2xl leading-none text-stone-500">×</button>
            </div>
            {confirmation ? (
              <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
                {confirmation}
                <button type="button" onClick={() => setSelectedService(null)} className="mt-4 block rounded-lg bg-red-900 px-4 py-2 font-bold text-amber-100">Cerrar</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ["nombre_contacto", "Nombre completo", "text", "Nombre y apellido"],
                  ["email", "Correo electrónico", "email", "correo@ejemplo.com"],
                  ["telefono", "Teléfono", "tel", "3001234567"],
                  ["fecha_evento", "Fecha estimada", "date", ""],
                  ["numero_personas", "Número de personas", "number", "20"],
                ].map(([name, label, type, placeholder]) => (
                  <label key={name} className="text-sm font-semibold text-stone-700">
                    {label}
                    <input
                      required={name !== "fecha_evento" && name !== "numero_personas"}
                      type={type}
                      min={type === "number" ? "1" : type === "date" ? new Date().toISOString().slice(0, 10) : undefined}
                      max={type === "number" ? "1000" : undefined}
                      value={form[name]}
                      onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                      placeholder={placeholder}
                      className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 font-normal"
                    />
                  </label>
                ))}
                <label className="text-sm font-semibold text-stone-700 sm:col-span-2">
                  Cuéntanos qué necesitas
                  <textarea
                    required
                    minLength="10"
                    maxLength="1000"
                    rows="4"
                    value={form.mensaje}
                    onChange={(event) => setForm((current) => ({ ...current, mensaje: event.target.value }))}
                    placeholder="Incluye tipo de evento, ubicación y preferencias."
                    className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 font-normal"
                  />
                </label>
                {error && <p className="sm:col-span-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
                <p className="text-xs text-stone-500 sm:col-span-2">
                  Debes iniciar sesión como Cliente para enviar la solicitud.{" "}
                  <Link to="/login" className="font-semibold text-red-900 underline">Iniciar sesión</Link>
                </p>
                <button type="submit" disabled={submitting} className="sm:col-span-2 rounded-lg bg-red-900 px-4 py-3 font-bold text-amber-100 disabled:opacity-50">
                  {submitting ? "Enviando..." : "Enviar solicitud"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
