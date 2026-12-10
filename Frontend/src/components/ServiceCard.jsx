import { priceFormatter } from "../services/catalog";

export default function ServiceCard({ service, onRequest }) {
  const details = service.caracteristicas.split("\n").filter(Boolean);
  return (
    <article className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
      <img src={service.image} alt={service.nombre} className="h-52 w-full object-cover" loading="lazy" />
      <div className="p-6">
        <h2 className="text-xl font-extrabold text-red-950">{service.nombre}</h2>
        <p className="mt-3 text-sm leading-6 text-stone-700">{service.descripcion}</p>
        <h3 className="mt-5 text-sm font-bold text-stone-800">Características</h3>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-stone-700">
          {details.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-stone-700">
          <strong>Condiciones:</strong> {service.condiciones}
        </p>
        <p className="mt-3 text-xs font-semibold text-stone-500">
          {service.precio_desde
            ? `Desde ${priceFormatter.format(Number(service.precio_desde))}`
            : "Precio: cotización personalizada"}
        </p>
        <button
          type="button"
          onClick={() => onRequest(service)}
          className="mt-5 block rounded-lg bg-red-900 px-4 py-3 text-center text-sm font-bold text-amber-100 hover:bg-red-800"
        >
          Solicitar este servicio
        </button>
      </div>
    </article>
  );
}
