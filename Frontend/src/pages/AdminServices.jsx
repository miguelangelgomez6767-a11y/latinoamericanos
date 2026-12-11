import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { getDishImage, priceFormatter } from "../services/catalog";

const EMPTY_SERVICE = {
  nombre: "",
  descripcion: "",
  caracteristicas: "",
  condiciones: "",
  precio_desde: "",
  imagen_url: "combo1.jpg",
  activo: true,
};

const SERVICE_IMAGES = [
  ["combo1.jpg", "Catering"],
  ["restaurante.jpg", "Experiencia gastronómica"],
  ["chef.jpg", "Taller de cocina"],
];

const REQUEST_STATES = [
  ["recibida", "Recibida"],
  ["en_revision", "En revisión"],
  ["cotizada", "Cotizada"],
  ["confirmada", "Confirmada"],
  ["cancelada", "Cancelada"],
];

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [servicesData, requestsData] = await Promise.all([
        apiRequest("/servicios?incluir_inactivos=true"),
        apiRequest("/servicios/admin/solicitudes"),
      ]);
      setServices(servicesData);
      setRequests(requestsData);
      setAlert({ type: "", text: "" });
    } catch (error) {
      setAlert({ type: "error", text: error.message || "No fue posible cargar los servicios." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(loadData, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const submitService = async (event) => {
    event.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      const payload = {
        ...form,
        precio_desde: form.precio_desde ? Number(form.precio_desde) : null,
      };
      await apiRequest(editingId ? `/servicios/${editingId}` : "/servicios", {
        method: editingId ? "PUT" : "POST",
        body: payload,
      });
      setForm(EMPTY_SERVICE);
      setEditingId(null);
      setAlert({
        type: "success",
        text: editingId ? "Servicio actualizado." : "Servicio registrado.",
      });
      await loadData();
    } catch (error) {
      setAlert({ type: "error", text: error.message || "No fue posible guardar el servicio." });
    }
  };

  const editService = (service) => {
    setEditingId(service.id);
    setForm({
      nombre: service.nombre,
      descripcion: service.descripcion,
      caracteristicas: service.caracteristicas,
      condiciones: service.condiciones,
      precio_desde: service.precio_desde ?? "",
      imagen_url: service.imagen_url || "combo1.jpg",
      activo: service.activo,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deactivateService = async (service) => {
    try {
      await apiRequest(`/servicios/${service.id}`, { method: "DELETE" });
      setAlert({ type: "success", text: `Servicio "${service.nombre}" desactivado.` });
      await loadData();
    } catch (error) {
      setAlert({ type: "error", text: error.message || "No fue posible desactivar el servicio." });
    }
  };

  const updateRequestState = async (requestId, estado) => {
    try {
      await apiRequest(`/servicios/admin/solicitudes/${requestId}/estado`, {
        method: "PATCH",
        body: { estado },
      });
      setAlert({ type: "success", text: "Estado de la solicitud actualizado." });
      await loadData();
    } catch (error) {
      setAlert({ type: "error", text: error.message || "No fue posible actualizar la solicitud." });
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-red-950">Gestión de servicios</h1>
        <p className="text-sm text-stone-600">
          Administra ofertas gastronómicas y el estado de sus solicitudes.
        </p>
      </header>

      {alert.text && (
        <p
          role={alert.type === "error" ? "alert" : "status"}
          className={`rounded-lg border p-3 text-sm ${
            alert.type === "error"
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-emerald-300 bg-emerald-50 text-emerald-900"
          }`}
        >
          {alert.text}
        </p>
      )}

      <form onSubmit={submitService} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-red-950">
          {editingId ? `Editar servicio #${editingId}` : "Registrar servicio"}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-stone-700">
            Nombre
            <input
              required
              minLength="2"
              maxLength="120"
              value={form.nombre}
              onChange={(event) => setForm({ ...form, nombre: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-semibold text-stone-700">
            Precio desde
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.precio_desde}
              onChange={(event) => setForm({ ...form, precio_desde: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-semibold text-stone-700 sm:col-span-2">
            Descripción
            <textarea
              required
              minLength="5"
              maxLength="500"
              rows="2"
              value={form.descripcion}
              onChange={(event) => setForm({ ...form, descripcion: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-semibold text-stone-700">
            Características (una por línea)
            <textarea
              required
              minLength="5"
              maxLength="1000"
              rows="4"
              value={form.caracteristicas}
              onChange={(event) => setForm({ ...form, caracteristicas: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-semibold text-stone-700">
            Condiciones
            <textarea
              required
              minLength="5"
              maxLength="1000"
              rows="4"
              value={form.condiciones}
              onChange={(event) => setForm({ ...form, condiciones: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <label className="text-sm font-semibold text-stone-700">
            Imagen
            <select
              value={form.imagen_url}
              onChange={(event) => setForm({ ...form, imagen_url: event.target.value })}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
            >
              {SERVICE_IMAGES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 self-end text-sm font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(event) => setForm({ ...form, activo: event.target.checked })}
            />
            Servicio activo
          </label>
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" className="rounded-lg bg-red-900 px-4 py-2.5 text-sm font-bold text-amber-100">
            {editingId ? "Guardar cambios" : "Crear servicio"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_SERVICE);
              }}
              className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-stone-600" role="status">Cargando servicios...</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <img
                src={getDishImage({ imagen_url: service.imagen_url })}
                alt=""
                className="h-36 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold text-red-950">{service.nombre}</h2>
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${service.activo ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"}`}>
                    {service.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-stone-600">{service.descripcion}</p>
                <p className="mt-2 text-sm font-semibold text-stone-800">
                  {service.precio_desde
                    ? `Desde ${priceFormatter.format(Number(service.precio_desde))}`
                    : "Cotización personalizada"}
                </p>
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => editService(service)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold">
                    Editar
                  </button>
                  {service.activo && (
                    <button type="button" onClick={() => deactivateService(service)} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-800">
                      Desactivar
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-red-950">Solicitudes recibidas</h2>
        {requests.length === 0 ? (
          <p className="mt-3 text-sm text-stone-600">Todavía no hay solicitudes de servicio.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-600">
                <tr>
                  <th className="px-3 py-3">Solicitud</th>
                  <th className="px-3 py-3">Cliente</th>
                  <th className="px-3 py-3">Servicio</th>
                  <th className="px-3 py-3">Fecha</th>
                  <th className="px-3 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="px-3 py-3 font-bold text-red-950">#{request.id}</td>
                    <td className="px-3 py-3">
                      <p>{request.cliente_nombre}</p>
                      <p className="text-xs text-stone-500">{request.cliente_email}</p>
                    </td>
                    <td className="px-3 py-3">{request.servicio_nombre}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {new Date(request.creado_en).toLocaleDateString("es-CO")}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        aria-label={`Estado de la solicitud ${request.id}`}
                        value={request.estado}
                        onChange={(event) => updateRequestState(request.id, event.target.value)}
                        className="rounded border border-stone-300 bg-white px-2 py-1"
                      >
                        {REQUEST_STATES.map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
