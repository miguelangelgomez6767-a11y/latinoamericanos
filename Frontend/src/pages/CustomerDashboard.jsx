import { Link } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import { priceFormatter } from "../services/catalog";

export default function CustomerDashboard({ usuario }) {
  const {
    data: orders = [],
    loading: loadingOrders,
    error: ordersError,
  } = useApiResource("/pedidos", {
    initialData: [],
    fallbackError: "No fue posible cargar tus pedidos.",
  });
  const {
    data: serviceRequests = [],
    loading: loadingServiceRequests,
    error: serviceRequestsError,
  } = useApiResource("/servicios/mis-solicitudes", {
    initialData: [],
    fallbackError: "No fue posible cargar tus solicitudes de servicio.",
  });

  const totalSpent = orders.reduce((total, order) => total + Number(order.total), 0);
  const pendingOrders = orders.filter(
    (order) => order.estado?.toLowerCase() === "pendiente"
  ).length;

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:px-8">
      <aside className="h-fit rounded-2xl bg-stone-900 p-5 text-amber-50 shadow-lg lg:sticky lg:top-24">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Mi cuenta</p>
        <p className="mt-2 text-lg font-bold">{usuario.nombre} {usuario.apellido}</p>
        <span className="mt-2 inline-flex rounded-full bg-red-900 px-3 py-1 text-xs font-semibold text-amber-100">
          Cliente
        </span>
        <nav className="mt-6 flex gap-2 overflow-x-auto lg:flex-col" aria-label="Navegación de mi cuenta">
          <a href="#resumen" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-stone-800">
            Resumen
          </a>
          <a href="#mis-datos" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-stone-800">
            Mis datos
          </a>
          <a href="#mis-compras" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-stone-800">
            Mis compras
          </a>
          <a href="#mis-servicios" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-stone-800">
            Mis servicios
          </a>
          <Link to="/catalogo" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-stone-800">
            Catálogo
          </Link>
        </nav>
        <Link
          to="/"
          className="mt-6 block rounded-lg border border-amber-500/40 px-3 py-2.5 text-center text-sm font-semibold text-amber-100 transition hover:bg-stone-800"
        >
          Volver a mi página
        </Link>
      </aside>

      <div className="min-w-0 space-y-6">
        <header
          id="resumen"
          className="scroll-mt-24 rounded-3xl bg-gradient-to-br from-red-950 via-red-900 to-stone-900 px-6 py-8 text-amber-50 shadow-xl sm:px-10"
        >
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Mi espacio</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Hola, {usuario.nombre}</h1>
          <p className="mt-3 text-sm text-amber-50/80">
            Consulta tus datos y el historial de tus compras.
          </p>
        </header>

        <section className="grid gap-3 sm:grid-cols-3" aria-label="Resumen de compras">
          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Pedidos realizados</p>
            <p className="mt-2 text-3xl font-extrabold text-red-950">
              {loadingOrders ? "…" : orders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Total comprado</p>
            <p className="mt-2 text-2xl font-extrabold text-red-950">
              {loadingOrders ? "…" : priceFormatter.format(totalSpent)}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Pendientes</p>
            <p className="mt-2 text-3xl font-extrabold text-red-950">
              {loadingOrders ? "…" : pendingOrders}
            </p>
          </div>
        </section>

        <section id="mis-datos" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-red-950">Mis datos</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Nombre</dt>
              <dd className="mt-1 font-medium text-stone-900">{usuario.nombre} {usuario.apellido}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Correo</dt>
              <dd className="mt-1 font-medium text-stone-900">{usuario.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Documento</dt>
              <dd className="mt-1 font-medium text-stone-900">
                {usuario.tipo_documento} · {usuario.numero_documento}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Teléfono</dt>
              <dd className="mt-1 font-medium text-stone-900">{usuario.telefono}</dd>
            </div>
          </dl>
          <Link
            to="/catalogo"
            className="mt-6 inline-flex rounded-lg bg-red-900 px-4 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-red-800"
          >
            Ir al catálogo
          </Link>
        </section>

        <section id="mis-compras" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-red-950">Mis compras</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950">
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {loadingOrders && (
            <p className="mt-4 text-sm text-stone-600" role="status">Cargando tus pedidos...</p>
          )}
          {ordersError && (
            <p className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">
              {ordersError}
            </p>
          )}
          {!loadingOrders && !ordersError && orders.length === 0 && (
            <p className="mt-4 text-sm text-stone-600">
              Todavía no tienes pedidos. Explora el catálogo para hacer tu primera compra.
            </p>
          )}
          {!loadingOrders && !ordersError && orders.length > 0 && (
            <ul className="mt-4 divide-y divide-stone-200">
              {orders.map((order) => (
                <li key={order.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-stone-900">Pedido #{order.id}</p>
                    <p className="font-bold text-red-950">
                      {priceFormatter.format(Number(order.total))}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {new Date(order.creado_en).toLocaleString("es-CO")} · Pedido: {order.estado} · Pago: {order.estado_pago || "sin iniciar"}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-stone-700">
                    {order.detalles.map((detail) => (
                      <li key={detail.id}>{detail.cantidad} × {detail.nombre_plato}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="mis-servicios" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-red-950">Mis solicitudes de servicio</h2>
          {loadingServiceRequests && (
            <p className="mt-4 text-sm text-stone-600" role="status">Cargando solicitudes...</p>
          )}
          {serviceRequestsError && (
            <p className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">
              {serviceRequestsError}
            </p>
          )}
          {!loadingServiceRequests && !serviceRequestsError && serviceRequests.length === 0 && (
            <p className="mt-4 text-sm text-stone-600">
              No tienes solicitudes de servicio. Puedes solicitar una cotización desde Servicios.
            </p>
          )}
          {!loadingServiceRequests && !serviceRequestsError && serviceRequests.length > 0 && (
            <ul className="mt-4 divide-y divide-stone-200">
              {serviceRequests.map((request) => (
                <li key={request.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-stone-900">{request.servicio_nombre}</p>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold capitalize text-amber-950">
                      {request.estado.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    Solicitud #{request.id} · {new Date(request.creado_en).toLocaleString("es-CO")}
                  </p>
                  {request.fecha_evento && (
                    <p className="mt-1 text-sm text-stone-600">
                      Fecha estimada: {new Date(request.fecha_evento).toLocaleDateString("es-CO")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/servicios"
            className="mt-5 inline-flex rounded-lg bg-red-900 px-4 py-2.5 text-sm font-bold text-amber-100 hover:bg-red-800"
          >
            Ver servicios
          </Link>
        </section>
      </div>
    </main>
  );
}
