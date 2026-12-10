import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { priceFormatter } from "../services/catalog";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [report, setReport] = useState(null);
  const [filters, setFilters] = useState({ buscar: "", estado: "", desde: "", hasta: "" });
  const [appliedFilters, setAppliedFilters] = useState({ buscar: "", estado: "", desde: "", hasta: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    Promise.all([
      apiRequest(`/pedidos/admin/listado?${params.toString()}`),
      apiRequest("/pedidos/admin/reportes/ventas"),
    ])
      .then(([data, sales]) => {
        if (active) {
          setOrders(data);
          setReport(sales);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "No fue posible cargar los pedidos.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [appliedFilters, refresh]);

  const updateStatus = async (orderId, estado) => {
    setError("");
    try {
      await apiRequest(`/pedidos/${orderId}/estado`, { method: "PATCH", body: { estado } });
      setLoading(true);
      setRefresh((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message || "No fue posible actualizar el pedido.");
    }
  };

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold text-red-950">Gestión de pedidos</h1>
        <p className="text-sm text-stone-600">Consulta compras, pagos y ventas; actualiza el estado comercial.</p>
      </header>
      {report && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-amber-200 bg-white p-4">
            <p className="text-xs font-bold uppercase text-stone-500">Pedidos registrados</p>
            <p className="mt-1 text-2xl font-extrabold text-red-950">{report.pedidos}</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-white p-4">
            <p className="text-xs font-bold uppercase text-stone-500">Ventas totales</p>
            <p className="mt-1 text-2xl font-extrabold text-red-950">{priceFormatter.format(Number(report.ventas_totales))}</p>
          </div>
        </div>
      )}
      <form
        onSubmit={(event) => { event.preventDefault(); setLoading(true); setAppliedFilters({ ...filters }); }}
        className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        <label className="text-xs font-semibold text-stone-600">Pedido o cliente
          <input value={filters.buscar} onChange={(event) => setFilters({ ...filters, buscar: event.target.value })} placeholder="Número, nombre, correo" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-stone-600">Estado
          <select value={filters.estado} onChange={(event) => setFilters({ ...filters, estado: event.target.value })} className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
            <option value="">Todos</option><option value="pendiente">Pendiente</option><option value="confirmado">Confirmado</option><option value="cancelado">Cancelado</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-stone-600">Desde
          <input type="date" value={filters.desde} onChange={(event) => setFilters({ ...filters, desde: event.target.value })} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-stone-600">Hasta
          <input type="date" value={filters.hasta} onChange={(event) => setFilters({ ...filters, hasta: event.target.value })} className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm" />
        </label>
        <button type="submit" className="self-end rounded-lg bg-red-900 px-4 py-2.5 text-sm font-bold text-amber-100">Buscar pedidos</button>
      </form>
      {error && <p className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {loading ? <p role="status" className="text-sm text-stone-600">Cargando pedidos...</p> : orders.length === 0 ? (
        <p className="rounded-xl bg-white p-5 text-sm text-stone-600">No hay pedidos para mostrar.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-600">
              <tr><th className="px-4 py-3">Pedido / cliente</th><th className="px-4 py-3">Detalle</th><th className="px-4 py-3">Fecha</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Pago</th><th className="px-4 py-3">Estado pedido</th></tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="px-4 py-4"><p className="font-bold text-red-950">#{order.id}</p><p className="mt-1">{order.cliente_nombre}</p><p className="text-xs text-stone-500">{order.cliente_email}</p></td>
                  <td className="px-4 py-4">{order.detalles.map((item) => <p key={item.id}>{item.cantidad} × {item.nombre_plato}</p>)}</td>
                  <td className="whitespace-nowrap px-4 py-4">{new Date(order.creado_en).toLocaleDateString("es-CO")}</td>
                  <td className="whitespace-nowrap px-4 py-4 font-semibold">{priceFormatter.format(Number(order.total))}</td>
                  <td className="px-4 py-4 capitalize">{order.estado_pago || "Sin pago iniciado"}</td>
                  <td className="px-4 py-4">
                    <select aria-label={`Estado del pedido ${order.id}`} value={order.estado} onChange={(event) => updateStatus(order.id, event.target.value)} className="rounded border border-stone-300 bg-white px-2 py-1">
                      <option value="pendiente">Pendiente</option><option value="confirmado">Confirmado</option><option value="cancelado">Cancelado</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
