import { Link } from "react-router-dom";
import { getDishImage, priceFormatter } from "../services/catalog";

export default function ProductCard({ dish, onAddToCart }) {
  const hasPrice = Number(dish.precio) > 0;

  return (
    <article className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
      <Link to={`/productos/${dish.id}`} aria-label={`Ver detalles de ${dish.nombre}`}>
        <img
          src={getDishImage(dish)}
          alt={dish.nombre}
          className="h-48 w-full object-cover"
          loading="lazy"
        />
      </Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-red-950">{dish.nombre}</h2>
            <p className="mt-1 text-sm text-stone-600">
              {dish.pais} · {dish.categoria}
            </p>
          </div>
          <p className="shrink-0 rounded-full bg-red-950 px-3 py-1 text-sm font-bold text-amber-300">
            {hasPrice ? priceFormatter.format(Number(dish.precio)) : "Precio pendiente"}
          </p>
        </div>
        <p className="mt-3 min-h-10 text-sm leading-relaxed text-stone-700">
          {dish.descripcion}
        </p>
        <p className="mt-2 text-xs font-semibold text-emerald-800">Disponible</p>
        <Link
          to={`/productos/${dish.id}`}
          className="mt-3 inline-flex text-sm font-semibold text-red-900 underline"
        >
          Ver detalles
        </Link>
        <button
          type="button"
          disabled={!hasPrice}
          onClick={() => onAddToCart(dish.id)}
          className="mt-4 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-600"
        >
          {hasPrice ? "Agregar a la compra" : "Disponible cuando tenga precio"}
        </button>
      </div>
    </article>
  );
}
