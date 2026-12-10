import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import { getDishImage, priceFormatter } from "../services/catalog";

export default function ProductDetail({ onAddToCart }) {
  const { productId } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { data: dish, loading, error } = useApiResource(`/platos/${productId}`, {
    fallbackError: "No fue posible cargar el producto.",
  });

  if (loading) {
    return <main className="mx-auto max-w-5xl px-4 py-12" role="status">Cargando producto...</main>;
  }
  if (error || !dish) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <p className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-800" role="alert">
          {error || "No encontramos este producto."}
        </p>
        <Link to="/catalogo" className="mt-4 inline-block font-semibold text-red-900 underline">
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const available = dish.activo && Number(dish.precio) > 0;
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/catalogo" className="text-sm font-semibold text-red-900 underline">
        ← Volver al catálogo
      </Link>
      <article className="mt-5 grid overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-lg md:grid-cols-2">
        <img src={getDishImage(dish)} alt={dish.nombre} className="h-full min-h-72 w-full object-cover" />
        <div className="p-6 sm:p-9">
          <p className="text-sm font-bold uppercase tracking-wider text-amber-800">{dish.pais} · {dish.categoria}</p>
          <h1 className="mt-2 text-3xl font-extrabold text-red-950">{dish.nombre}</h1>
          <p className="mt-4 leading-7 text-stone-700">{dish.descripcion}</p>
          <p className="mt-6 text-2xl font-extrabold text-red-950">
            {Number(dish.precio) > 0 ? priceFormatter.format(Number(dish.precio)) : "Precio pendiente"}
          </p>
          <p className={`mt-2 text-sm font-semibold ${dish.activo ? "text-emerald-800" : "text-red-700"}`}>
            {dish.activo ? "Disponible para ordenar" : "No disponible actualmente"}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-amber-50 p-4 text-sm">
            <dt className="font-semibold text-stone-600">Origen</dt><dd>{dish.pais}</dd>
            <dt className="font-semibold text-stone-600">Categoría</dt><dd>{dish.categoria}</dd>
            <dt className="font-semibold text-stone-600">Preparación</dt><dd>Receta tradicional latinoamericana</dd>
          </dl>
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold text-stone-700">
              Cantidad
              <input
                type="number"
                min="1"
                max="99"
                value={quantity}
                onChange={(event) => setQuantity(Math.min(99, Math.max(1, Number(event.target.value) || 1)))}
                className="mt-1 block w-24 rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <button
              type="button"
              disabled={!available}
              onClick={() => {
                onAddToCart(dish.id, quantity);
                setAdded(true);
              }}
              className="rounded-lg bg-red-900 px-5 py-3 font-bold text-amber-100 hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Agregar al carrito
            </button>
            {added && <Link to="/carrito" className="text-sm font-semibold text-red-900 underline">Ver carrito</Link>}
          </div>
        </div>
      </article>
    </main>
  );
}
