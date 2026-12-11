import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../services/api";

const WELCOME = "¡Hola! Soy el asistente de Latinoamericanos. Puedo ayudarte con platos, servicios, compras, pagos y pedidos.";
const QUICK_QUESTIONS = [
  "¿Qué platos disponibles tienen?",
  "¿Cómo hago una compra?",
  "¿Qué métodos de pago aceptan?",
  "¿Cuál es el estado de mis pedidos?",
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([{ role: "assistant", text: WELCOME }]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const endOfMessages = useRef(null);

  useEffect(() => {
    endOfMessages.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, processing, open]);

  const send = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || processing) return;
    setQuestion("");
    setError("");
    setMessages((current) => [...current, { role: "user", text }]);
    setProcessing(true);
    try {
      const response = await apiRequest("/chatbot/preguntar", {
        method: "POST",
        body: { pregunta: text },
      });
      setMessages((current) => [...current, { role: "assistant", text: response.respuesta }]);
    } catch (requestError) {
      setError(requestError.message || "No fue posible obtener una respuesta.");
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setMessages([{ role: "assistant", text: WELCOME }]);
    setError("");
    setQuestion("");
  };

  return (
    <div className="fixed bottom-5 right-24 z-50 sm:right-24">
      {open && (
        <section className="mb-3 flex h-[min(34rem,calc(100vh-7rem))] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-amber-300 bg-white shadow-2xl" aria-label="Asistente virtual">
          <header className="flex items-center justify-between bg-red-950 px-4 py-3 text-amber-50">
            <div>
              <h2 className="font-bold">Asistente virtual</h2>
              <p className="text-xs text-amber-200">Latinoamericanos</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={reset} className="rounded px-2 py-1 text-xs font-semibold hover:bg-red-800" aria-label="Reiniciar conversación">Reiniciar</button>
              <button type="button" onClick={() => setOpen(false)} className="rounded px-2 py-1 text-lg leading-none hover:bg-red-800" aria-label="Cerrar chat">×</button>
            </div>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-amber-50 p-4" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-5 ${message.role === "user" ? "rounded-br-sm bg-red-900 text-amber-50" : "rounded-bl-sm bg-white text-stone-800 shadow-sm"}`}>
                  {message.text}
                </p>
              </div>
            ))}
            {processing && <p className="text-xs text-stone-500" role="status">El asistente está escribiendo…</p>}
            {error && <p className="rounded-lg border border-red-300 bg-red-50 p-2 text-xs text-red-800" role="alert">{error}</p>}
            <div ref={endOfMessages} />
          </div>
          <div className="flex gap-2 overflow-x-auto border-t border-stone-200 bg-white px-3 pt-3" aria-label="Preguntas sugeridas">
            {QUICK_QUESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={processing}
                onClick={() => setQuestion(suggestion)}
                className="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-red-950 hover:bg-amber-100 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-stone-200 bg-white p-3">
            <label htmlFor="chat-question" className="sr-only">Escribe tu pregunta</label>
            <input id="chat-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} placeholder="Escribe tu pregunta..." className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-red-800 focus:outline-none focus:ring-2 focus:ring-red-100" />
            <button type="submit" disabled={!question.trim() || processing} className="rounded-lg bg-red-900 px-3 py-2 text-sm font-bold text-amber-100 disabled:opacity-50">Enviar</button>
          </form>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Cerrar asistente virtual" : "Abrir asistente virtual"}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-2xl text-red-950 shadow-xl transition hover:scale-105"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}
