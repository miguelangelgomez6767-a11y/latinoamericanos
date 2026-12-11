import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { priceFormatter } from "../services/catalog";

const PAYMENT_STATES = {
  aprobada: {
    title: "Pago aprobado",
    message: "Tu pago fue confirmado. Puedes consultar el pedido en tu cuenta.",
    className: "border-emerald-300 bg-emerald-50 text-emerald-900",
  },
  rechazada: {
    title: "Pago rechazado",
    message: "Wompi no aprobó la transacción. Consulta tu pedido o intenta nuevamente.",
    className: "border-red-300 bg-red-50 text-red-900",
  },
  cancelada: {
    title: "Pago cancelado",
    message: "La transacción fue cancelada. El pedido permanece en tu historial.",
    className: "border-stone-300 bg-stone-50 text-stone-800",
  },
  pendiente: {
    title: "Pago pendiente",
    message: "Estamos esperando la confirmación de Wompi. Esta página actualizará el estado automáticamente.",
    className: "border-amber-300 bg-amber-50 text-amber-950",
  },
};

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const reference =
    searchParams.get("reference") ||
    sessionStorage.getItem("wompi_payment_reference");
  const [refreshKey, setRefreshKey] = useState(0);
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(reference));

  useEffect(() => {
    if (!reference) {
      return undefined;
    }

    let active = true;
    let timeoutId;
    let attempts = 0;

    const checkPayment = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await apiRequest(
          `/pagos/${encodeURIComponent(reference)}`
        );
        if (!active) return;
        setPayment(result);

        if (result.estado === "pendiente" && attempts < 10) {
          attempts += 1;
          timeoutId = window.setTimeout(checkPayment, 3000);
        } else if (result.estado !== "pendiente") {
          sessionStorage.removeItem("wompi_payment_reference");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "No fue posible consultar el pago.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    checkPayment();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [reference, refreshKey]);

  const paymentState = PAYMENT_STATES[payment?.estado];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <section className="rounded-2xl border border-amber-200 bg-white p-7 shadow">
        <p className="text-sm font-bold uppercase tracking-wider text-amber-800">
          Resultado de la transacción
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-red-950">
          {paymentState?.title || "Consulta de pago"}
        </h1>

        {!reference && (
          <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            No encontramos la referencia de esta transacción en esta sesión.
            Inicia sesión y consulta el historial de pedidos para verificarla.
          </p>
        )}

        {reference && loading && (
          <p className="mt-4 text-sm text-stone-600" role="status">
            Consultando el estado del pago...
          </p>
        )}

        {error && (
          <p
            className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
            role="alert"
          >
            {error}
          </p>
        )}

        {payment && (
          <div
            className={`mt-4 rounded-lg border p-4 ${paymentState?.className || "border-stone-300 bg-stone-50 text-stone-800"}`}
            role="status"
          >
            <p>{paymentState?.message || "El estado de la transacción no está disponible."}</p>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold">Referencia</dt>
                <dd>{payment.referencia}</dd>
              </div>
              <div>
                <dt className="font-semibold">Pedido</dt>
                <dd>#{payment.pedido_id}</dd>
              </div>
              <div>
                <dt className="font-semibold">Total</dt>
                <dd>{priceFormatter.format(Number(payment.total))}</dd>
              </div>
              {payment.transaccion_id && (
                <div>
                  <dt className="font-semibold">Transacción Wompi</dt>
                  <dd>{payment.transaccion_id}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {reference && (error || payment?.estado === "pendiente") && (
          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            className="mt-4 rounded-lg border border-red-900 px-4 py-2 font-semibold text-red-900 hover:bg-red-50 disabled:opacity-50"
          >
            Consultar de nuevo
          </button>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/mi-cuenta"
            className="rounded-lg bg-red-900 px-4 py-2.5 font-bold text-amber-100 hover:bg-red-800"
          >
            Ver mis pedidos
          </Link>
          <Link
            to="/catalogo"
            className="rounded-lg border border-stone-300 px-4 py-2.5 font-semibold text-stone-800 hover:bg-stone-50"
          >
            Volver al catálogo
          </Link>
        </div>
      </section>
    </main>
  );
}
