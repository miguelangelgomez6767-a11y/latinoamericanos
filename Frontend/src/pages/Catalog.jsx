import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import useApiResource from "../hooks/useApiResource";
import {
  COMBO_IMAGE_PRODUCTS,
  getDishImage,
  priceFormatter,
} from "../services/catalog";

export default function Catalog({
  usuario,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onUpdateCartQuantity,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const {
    data: dishes = [],
    loading,
    error: catalogError,
  } = useApiResource("/platos?solo_activos=true", {
    initialData: [],
    fallbackError: "No fue posible cargar el catálogo. Intenta nuevamente más tarde.",
  });

  const dishesById = useMemo(
    () => new Map(dishes.map((dish) => [dish.id, dish])),
    [dishes]
  );
  const registeredComboImages = useMemo(
    () =>
      new Set(
        dishes
          .map((dish) => dish.imagen_url?.trim().toLowerCase())
          .filter(Boolean)
      ),
    [dishes]
  );
  const combosPendingPrice = COMBO_IMAGE_PRODUCTS.filter(
    (combo) => !registeredComboImages.has(combo.image)
  );
  const categories = [...new Set(dishes.map((dish) => dish.categoria))];
  const visibleDishes = dishes.filter((dish) => {
    const matchesSearch = `${dish.nombre} ${dish.descripcion} ${dish.pais} ${dish.categoria}`
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es"));
    return matchesSearch && (category === "Todas" || dish.categoria === category);
  });
  const cartDetails = cartItems.map((item) => ({
    ...item,
    dish: dishesById.get(item.platoId),
  }));
  const total = cartDetails.reduce(
    (sum, item) =>
      item.dish && Number(item.dish.precio) > 0
        ? sum + Number(item.dish.precio) * item.cantidad
        : sum,
    0
  );
  const hasUnavailableDish = cartDetails.some(
    (item) => !item.dish || Number(item.dish.precio) <= 0
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="rounded-3xl bg-gradient-to-br from-red-950 via-red-900 to-stone-900 px-6 py-10 text-amber-50 shadow-xl sm:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
          Sabores para compartir
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Catálogo de platos</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-amber-50/80 sm:text-base">
          Explora platos latinoamericanos, filtra por categoría y consulta cada preparación antes
          de agregarla a tu carrito.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-label="Platos disponibles">
          <div className="mb-5 grid gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_14rem]">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-stone-700">Buscar platos</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Nombre, país o ingrediente"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-200"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-stone-700">Categoría</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-200"
              >
                <option>Todas</option>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          {loading && (
            <p className="rounded-xl bg-white p-5 text-center text-stone-600 shadow" role="status">
              Cargando catálogo...
            </p>
          )}
          {catalogError && (
            <p className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-800" role="alert">
              {catalogError}
            </p>
          )}
          {!loading && !catalogError && dishes.length === 0 && (
            <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center shadow">
              <h2 className="text-lg font-bold text-red-950">Todavía no hay platos disponibles</h2>
              <p className="mt-2 text-sm text-stone-600">
                Los platos activos que se agreguen desde Gestión de Platos aparecerán aquí.
              </p>
              {usuario?.rol_nombre?.toLowerCase() === "administrador" && (
                <Link
                  to="/admin"
                  className="mt-4 inline-flex rounded-lg bg-red-900 px-4 py-2 text-sm font-bold text-amber-100 hover:bg-red-800"
                >
                  Agregar platos al catálogo
                </Link>
              )}
            </div>
          )}
          {!loading && !catalogError && visibleDishes.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleDishes.map((dish) => (
                <ProductCard key={dish.id} dish={dish} onAddToCart={onAddToCart} />
              ))}
            </div>
          )}
          {!loading && !catalogError && dishes.length > 0 && visibleDishes.length === 0 && (
            <p className="rounded-xl bg-white p-5 text-center text-stone-600 shadow">
              No encontramos platos con esos filtros.
            </p>
          )}

          {combosPendingPrice.length > 0 && (
            <section className="mt-8" aria-labelledby="combos-title">
              <div className="mb-4">
                <h2 id="combos-title" className="text-xl font-extrabold text-red-950">
                  Combos
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Estos combos usan las imágenes del proyecto. Se podrán agregar a la compra
                  cuando tengan precio registrado.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {combosPendingPrice.map((combo) => (
                  <article
                    key={combo.image}
                    className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm"
                  >
                    <img
                      src={getDishImage({ imagen_url: combo.image })}
                      alt={combo.name}
                      className="h-48 w-full object-cover"
                      loading="lazy"
                    />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-bold text-red-950">{combo.name}</h3>
                        <p className="shrink-0 rounded-full bg-stone-100 px-3 py-1 text-sm font-bold text-stone-600">
                          Precio pendiente
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled
                        className="mt-4 w-full cursor-not-allowed rounded-lg bg-stone-200 px-4 py-2.5 text-sm font-bold text-stone-600"
                      >
                        Agregar cuando tenga precio
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              {usuario?.rol_nombre?.toLowerCase() === "administrador" && (
                <Link
                  to="/admin"
                  className="mt-4 inline-flex rounded-lg bg-red-900 px-4 py-2 text-sm font-bold text-amber-100 hover:bg-red-800"
                >
                  Registrar combos y sus precios
                </Link>
              )}
            </section>
          )}
        </section>

        <aside
          id="carrito"
          className="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg lg:sticky lg:top-24"
        >
          <h2 className="text-xl font-extrabold text-red-950">Mi compra</h2>
          {cartDetails.length === 0 ? (
            <p className="mt-4 text-sm text-stone-600">
              Aún no agregas platos ni combos con precio definido.
            </p>
          ) : (
            <>
              <ul className="mt-4 divide-y divide-stone-200">
                {cartDetails.map((item) => (
                  <li
                    key={item.platoId}
                    className="space-y-2 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-stone-900">
                          {item.dish?.nombre || "Plato ya no disponible"}
                        </p>
                        {item.dish && Number(item.dish.precio) > 0 ? (
                          <p className="mt-1 text-xs text-stone-600">
                            {priceFormatter.format(Number(item.dish.precio))} c/u
                          </p>
                        ) : item.dish ? (
                          <p className="mt-1 text-xs text-amber-800">Precio pendiente</p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(item.platoId)}
                        className="text-xs font-semibold text-red-800 underline"
                      >
                        Quitar
                      </button>
                    </div>
                    {item.dish && Number(item.dish.precio) > 0 ? (
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            aria-label={`Quitar una unidad de ${item.dish.nombre}`}
                            disabled={item.cantidad <= 1}
                            onClick={() =>
                              onUpdateCartQuantity(item.platoId, item.cantidad - 1)
                            }
                            className="h-7 w-7 rounded-full bg-stone-100 font-bold disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-sm">{item.cantidad}</span>
                          <button
                            type="button"
                            aria-label={`Agregar una unidad de ${item.dish.nombre}`}
                            disabled={item.cantidad >= 99}
                            onClick={() =>
                              onUpdateCartQuantity(item.platoId, item.cantidad + 1)
                            }
                            className="h-7 w-7 rounded-full bg-stone-100 font-bold disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-stone-800">
                          {priceFormatter.format(Number(item.dish.precio) * item.cantidad)}
                        </span>
                      </div>
                    ) : (
                      <p className="text-xs text-red-700">
                        Retira este plato o define su precio en Gestión de Platos para confirmar.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4 text-base font-extrabold text-red-950">
                <span>Total</span>
                <span>{priceFormatter.format(total)}</span>
              </div>
            </>
          )}

          {cartDetails.length > 0 && !usuario && (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-stone-600">
                Inicia sesión con una cuenta Cliente para guardar el pedido.
              </p>
              <Link
                to="/login"
                className="block rounded-lg bg-red-900 px-4 py-2.5 text-center text-sm font-bold text-amber-100 hover:bg-red-800"
              >
                Iniciar sesión
              </Link>
            </div>
          )}
          {cartDetails.length > 0 && hasUnavailableDish && (
            <p className="mt-2 text-xs text-red-700">
              Quita los platos sin precio o no disponibles antes de confirmar.
            </p>
          )}
          {cartDetails.length > 0 && (
            <Link
              to="/carrito"
              className="mt-4 block w-full rounded-lg bg-red-900 px-4 py-3 text-center text-sm font-bold text-amber-100 transition hover:bg-red-800"
            >
              Revisar carrito
            </Link>
          )}
        </aside>
      </div>
    </main>
  );
}
