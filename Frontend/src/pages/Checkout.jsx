import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useApiResource from "../hooks/useApiResource";
import { apiRequest } from "../services/api";
import { priceFormatter } from "../services/catalog";

export default function Checkout({ usuario, cartItems, onClearCart }) {
  const [form, setForm] = useState({
    nombre_completo: `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim(),
    email: usuario.email || "",
    telefono: usuario.telefono || "",
    direccion: usuario.direccion || "",
    ciudad: "",
    departamento: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const { data: dishes = [], error: catalogError } = useApiResource(
    "/platos?solo_activos=true",
    {
      initialData: [],
      fallbackError: "No fue posible verificar los productos.",
    }
  );

  const byId = useMemo(() => new Map(dishes.map((dish) => [dish.id, dish])), [dishes]);
  const lines = cartItems.map((item) => ({ ...item, dish: byId.get(item.platoId) }));
  const subtotal = lines.reduce(
    (total, item) => total + (item.dish ? Number(item.dish.precio) * item.cantidad : 0),
    0
  );
  const unavailable = lines.length === 0 || lines.some((item) => !item.dish || Number(item.dish.precio) <= 0);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const order = await apiRequest("/pedidos/checkout", {
        method: "POST",
        body: {
          ...form,
          items: cartItems.map(({ platoId, cantidad }) => ({ plato_id: platoId, cantidad })),
        },
      });
      onClearCart();
      try {
        const payment = await apiRequest(`/pagos/pedido/${order.id}/iniciar`, { method: "POST" });
        if (payment.checkout_url) {
          sessionStorage.setItem("wompi_payment_reference", payment.referencia);
          window.location.assign(payment.checkout_url);
          return;
        }
        setConfirmation({
          orderId: order.id,
          total: order.total,
          message: payment.mensaje,
          reference: payment.referencia,
        });
      } catch (paymentError) {
        setConfirmation({
          orderId: order.id,
          total: order.total,
          message: `El pedido quedó registrado, pero no se pudo iniciar el pago: ${paymentError.message}`,
        });
      }
    } catch (requestError) {
      setError(requestError.message || "No fue posible registrar el pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section className="rounded-2xl border border-emerald-300 bg-white p-7 shadow">
          <h1 className="text-2xl font-extrabold text-emerald-900">Pedido #{confirmation.orderId} registrado</h1>
          <p className="mt-3 text-stone-700">Total: {priceFormatter.format(Number(confirmation.total))}</p>
          <p className="mt-2 text-sm text-stone-600">{confirmation.message}</p>
          {confirmation.reference && <p className="mt-2 text-xs text-stone-500">Referencia: {confirmation.reference}</p>}
          <Link to="/mi-cuenta" className="mt-5 inline-block rounded-lg bg-red-900 px-4 py-2.5 font-bold text-amber-100">Ver mis pedidos</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-red-950">Finalizar compra</h1>
      <p className="mt-2 text-stone-600">Confirma tus datos y el resumen antes de continuar al pago.</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-red-950">Datos de entrega y contacto</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["nombre_completo", "Nombre completo", "text"],
              ["email", "Correo electrónico", "email"],
              ["telefono", "Número de contacto", "tel"],
              ["direccion", "Dirección de entrega", "text"],
              ["ciudad", "Ciudad", "text"],
              ["departamento", "Departamento", "text"],
            ].map(([name, label, type]) => (
              <label key={name} className="text-sm font-semibold text-stone-700">
                {label}
                <input
                  required
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                  maxLength={name === "direccion" ? 200 : 150}
                  className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 font-normal focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-200"
                />
              </label>
            ))}
          </div>
          <p className="text-xs text-stone-500">El pago se procesa en Wompi en modo de pruebas cuando esté configurado.</p>
          {(error || catalogError) && (
            <p className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">
              {error || catalogError}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || unavailable}
            className="w-full rounded-lg bg-red-900 px-4 py-3 font-bold text-amber-100 hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Registrando pedido..." : "Confirmar pedido y continuar al pago"}
          </button>
          {unavailable && <p className="text-sm text-red-700">El carrito está vacío o contiene productos no disponibles. Verifica el catálogo y vuelve al carrito.</p>}
          <Link to="/carrito" className="block text-center text-sm font-semibold text-red-900 underline">Volver al carrito</Link>
        </form>

        <aside className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold text-red-950">Resumen del pedido</h2>
          {lines.map((item) => (
            <div key={item.platoId} className="mt-3 flex justify-between gap-3 text-sm">
              <span>{item.cantidad} × {item.dish?.nombre || "Producto no disponible"}</span>
              <span className="shrink-0">{item.dish ? priceFormatter.format(Number(item.dish.precio) * item.cantidad) : "—"}</span>
            </div>
          ))}
          <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-sm"><span>Subtotal</span><span>{priceFormatter.format(subtotal)}</span></div>
          <div className="mt-2 flex justify-between text-sm"><span>Costos adicionales</span><span>{priceFormatter.format(0)}</span></div>
          <div className="mt-3 flex justify-between font-extrabold text-red-950"><span>Total</span><span>{priceFormatter.format(subtotal)}</span></div>
        </aside>
      </div>
    </main>
  );
}
