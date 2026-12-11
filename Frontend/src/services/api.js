const configuredApiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const API_URL = /^https?:\/\//i.test(configuredApiUrl)
  ? configuredApiUrl.replace(/\/$/, "")
  : `https://${configuredApiUrl.includes(".")
      ? configuredApiUrl.replace(/\/$/, "")
      : `${configuredApiUrl.replace(/\/$/, "")}.onrender.com`}`;

const FIELD_LABELS = {
  nombre: "Nombre",
  apellido: "Apellido",
  tipo_documento: "Tipo de documento",
  numero_documento: "Número de documento",
  direccion: "Dirección",
  telefono: "Teléfono",
  email: "Correo electrónico",
  password: "Contraseña",
  confirm_password: "Confirmación de contraseña",
  acepta_tratamiento_datos: "Tratamiento de datos",
};

function formatErrorDetail(detail) {
  if (typeof detail === "string") return detail;
  if (!Array.isArray(detail)) return "Ocurrió un error en la solicitud.";

  return detail
    .map((item) => {
      if (!item || typeof item !== "object") return String(item);
      const location = Array.isArray(item.loc) ? item.loc : [];
      const field = location[location.length - 1];
      const label = FIELD_LABELS[field];
      const message = item.msg || "El valor no es válido.";
      if (item.type === "missing" || message === "Field required") {
        return `${label || "Este campo"}: es obligatorio.`;
      }
      return label ? `${label}: ${message}` : message;
    })
    .filter(Boolean)
    .join("\n");
}

export function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

export async function apiRequest(endpoint, { method = "GET", body, token } = {}) {
  const authToken = token ?? getToken();
  const headers = { "Content-Type": "application/json" };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(formatErrorDetail(data.detail));
  }
  return data;
}