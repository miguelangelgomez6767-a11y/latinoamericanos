import { useMemo } from "react";
import { Link } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import { getDishImage, priceFormatter } from "../services/catalog";

export default function ShoppingCart({ cartItems, onUpdateCartQuantity, onRemoveFromCart }) {
  const {
    data: dishes = [],
    loading,
    error,
  } = useApiResource("/platos?solo_activos=true", {
    initialData: [],
    fallbackError: "No fue posible verificar el catálogo.",
  });

  const productsById = useMemo(() => new Map(dishes.map((dish) => [dish.id, dish])), [dishes]);
  const lines = cartItems.map((item) => ({
    ...item,
    dish: productsById.get(item.platoId),
  }));
  const subtotal = lines.reduce(
    (total, line) => total + (line.dish ? Number(line.dish.precio) * line.cantidad : 0),
    0
  );
  const unavailable = lines.some((line) => !line.dish || Number(line.dish.precio) <= 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-3xl bg-gradient-to-br from-red-950 via-red-900 to-stone-900 px-6 py-8 text-amber-50 shadow-xl">
        <p className="text-sm font-bold uppercase tracking-wider text-amber-300">Tu selección</p>
        <h1 className="mt-2 text-3xl font-extrabold">Carrito de compras</h1>
        <p className="mt-2 text-amber-50/80">Revisa cantidades y disponibilidad antes de finalizar.</p>
      </header>

      {loading && <p className="mt-6" role="status">Verificando disponibilidad...</p>}
      {error && <p className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800" role="alert">{error}</p>}
      {!loading && !error && lines.length === 0 && (
        <section className="mt-6 rounded-2xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-bold text-red-950">Tu carrito está vacío</h2>
          <p className="mt-2 text-stone-600">Descubre platos para agregar a tu compra.</p>
          <Link to="/catalogo" className="mt-5 inline-block rounded-lg bg-red-900 px-5 py-3 font-bold text-amber-100">
            Explorar catálogo
          </Link>
        </section>
      )}
      {!loading && !error && lines.length > 0 && (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="divide-y divide-stone-200 rounded-2xl border border-amber-200 bg-white px-5 shadow-sm" aria-label="Productos en el carrito">
            {lines.map((line) => (
              <article key={line.platoId} className="flex flex-col gap-4 py-5 sm:flex-row">
                {line.dish && (
                  <img src={getDishImage(line.dish)} alt="" className="h-28 w-full rounded-xl object-cover sm:w-36" />
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-red-950">{line.dish?.nombre || "Producto no disponible"}</h2>
                  {line.dish ? (
                    <>
                      <p className="mt-1 text-sm text-stone-600">{priceFormatter.format(Number(line.dish.precio))} c/u</p>
                      <p className={`mt-1 text-xs font-semibold ${Number(line.dish.precio) > 0 ? "text-emerald-800" : "text-red-700"}`}>
                        {Number(line.dish.precio) > 0 ? "Disponible" : "Precio no configurado"}
                      </p>
                    </>
                  ) : <p className="mt-1 text-sm text-red-700">Retíralo para continuar; ya no está disponible.</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <label className="text-sm text-stone-600">
                      Cantidad
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={line.cantidad}
                        onChange={(event) => onUpdateCartQuantity(line.platoId, Math.min(99, Math.max(1, Number(event.target.value) || 1)))}
                        className="ml-2 w-20 rounded border border-stone-300 px-2 py-1"
                      />
                    </label>
                    <button type="button" onClick={() => onRemoveFromCart(line.platoId)} className="text-sm font-semibold text-red-800 underline">
                      Eliminar
                    </button>
                  </div>
                </div>
                {line.dish && (
                  <p className="font-bold text-stone-900">{priceFormatter.format(Number(line.dish.precio) * line.cantidad)}</p>
                )}
              </article>
            ))}
          </section>

          <aside className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-red-950">Resumen</h2>
            <div className="mt-4 flex justify-between text-sm text-stone-700"><span>Subtotal</span><span>{priceFormatter.format(subtotal)}</span></div>
            <div className="mt-2 flex justify-between text-sm text-stone-700"><span>Costos adicionales</span><span>{priceFormatter.format(0)}</span></div>
            <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 font-extrabold text-red-950"><span>Total</span><span>{priceFormatter.format(subtotal)}</span></div>
            {unavailable && <p className="mt-3 text-sm text-red-700">Retira los productos no disponibles antes de continuar.</p>}
            <Link
              to="/checkout"
              aria-disabled={unavailable}
              onClick={(event) => { if (unavailable) event.preventDefault(); }}
              className={`mt-5 block rounded-lg px-4 py-3 text-center font-bold ${unavailable ? "pointer-events-none bg-stone-200 text-stone-500" : "bg-red-900 text-amber-100 hover:bg-red-800"}`}
            >
              Finalizar compra
            </Link>
            <Link to="/catalogo" className="mt-3 block text-center text-sm font-semibold text-red-900 underline">
              Continuar comprando
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
