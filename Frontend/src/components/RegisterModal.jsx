import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { isValidPersonName } from "../validation";

const INITIAL_FORM = {
  nombre: "",
  apellido: "",
  tipo_documento: "CC",
  numero_documento: "",
  direccion: "",
  telefono: "",
  email: "",
  password: "",
  confirm_password: "",
  acepta_tratamiento_datos: false,
};

function evaluatePasswordRules(password) {
  return {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

function validateRegistrationForm(form) {
  const validationErrors = {};

  if (!form.nombre.trim()) {
    validationErrors.nombre = "El nombre es obligatorio.";
  } else if (form.nombre.trim().length < 2 || form.nombre.trim().length > 20) {
    validationErrors.nombre = "Debe tener entre 2 y 20 caracteres.";
  } else if (!isValidPersonName(form.nombre)) {
    validationErrors.nombre = "Usa solo letras, espacios, guiones o apóstrofos.";
  }

  if (!form.apellido.trim()) {
    validationErrors.apellido = "El apellido es obligatorio.";
  } else if (form.apellido.trim().length < 2 || form.apellido.trim().length > 20) {
    validationErrors.apellido = "Debe tener entre 2 y 20 caracteres.";
  } else if (!isValidPersonName(form.apellido)) {
    validationErrors.apellido = "Usa solo letras, espacios, guiones o apóstrofos.";
  }

  if (!form.tipo_documento) {
    validationErrors.tipo_documento = "Selecciona un tipo de documento.";
  }

  if (!form.numero_documento.trim()) {
    validationErrors.numero_documento = "El número de documento es obligatorio.";
  } else if (!/^[A-Za-z0-9]{5,30}$/.test(form.numero_documento.trim())) {
    validationErrors.numero_documento = "Debe tener entre 5 y 30 caracteres alfanuméricos.";
  }

  if (!form.direccion.trim()) {
    validationErrors.direccion = "La dirección es obligatoria.";
  } else if (form.direccion.trim().length < 5 || form.direccion.trim().length > 200) {
    validationErrors.direccion = "Ingresa una dirección válida (mínimo 5 caracteres).";
  }

  if (!form.telefono.trim()) {
    validationErrors.telefono = "El teléfono es obligatorio.";
  } else if (!/^\d{7,25}$/.test(form.telefono.trim())) {
    validationErrors.telefono = "Ingresa entre 7 y 25 dígitos numéricos.";
  }

  if (!form.email.trim()) {
    validationErrors.email = "El correo electrónico es obligatorio.";
  } else if (form.email.trim().length > 150) {
    validationErrors.email = "El correo no puede superar 150 caracteres.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    validationErrors.email = "Ingresa un correo electrónico válido.";
  }

  const passwordRules = evaluatePasswordRules(form.password);
  if (!form.password) {
    validationErrors.password = "La contraseña es obligatoria.";
  } else if (!Object.values(passwordRules).every(Boolean)) {
    validationErrors.password = "La contraseña no cumple todos los requisitos de seguridad.";
  }

  if (!form.confirm_password) {
    validationErrors.confirm_password = "Confirma tu contraseña.";
  } else if (form.password !== form.confirm_password) {
    validationErrors.confirm_password = "Las contraseñas no coinciden.";
  }

  if (!form.acepta_tratamiento_datos) {
    validationErrors.acepta_tratamiento_datos =
      "Debes aceptar la política de tratamiento de datos personales.";
  }

  return validationErrors;
}

export default function RegisterModal({ onClose, onSuccessRegister }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const errors = validateRegistrationForm(form);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const passwordRules = evaluatePasswordRules(form.password);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let nextValue = type === "checkbox" ? checked : value;

    if (name === "nombre" || name === "apellido") {
      nextValue = value.slice(0, 20);
    } else if (name === "telefono") {
      nextValue = value.replace(/\D/g, "").slice(0, 25);
    } else if (name === "numero_documento") {
      nextValue = value.replace(/[^A-Za-z0-9]/g, "").slice(0, 30);
    } else if (name === "direccion") {
      nextValue = value.slice(0, 200);
    } else if (name === "email") {
      nextValue = value.slice(0, 150);
    } else if (name === "password" || name === "confirm_password") {
      nextValue = value.slice(0, 128);
    }

    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setTouched((prev) => ({ ...prev, [name]: true }));
    setServerError("");
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const getInputClass = (fieldName) => {
    const base =
      "w-full rounded-lg border px-3.5 py-2 text-sm outline-none transition bg-white text-stone-900";
    if (!touched[fieldName] && !form[fieldName]) {
      return `${base} border-stone-300 focus:border-amber-500`;
    }
    if (errors[fieldName]) {
      return `${base} border-red-500 ring-1 ring-red-500`;
    }
    return `${base} border-emerald-600 ring-1 ring-emerald-600`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formErrors = validateRegistrationForm(form);
    setTouched({
      nombre: true,
      apellido: true,
      tipo_documento: true,
      numero_documento: true,
      direccion: true,
      telefono: true,
      email: true,
      password: true,
      confirm_password: true,
      acepta_tratamiento_datos: true,
    });

    if (Object.keys(formErrors).length > 0) {
      setServerError("Completa o corrige los campos marcados antes de crear la cuenta.");
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: {
          ...form,
          email: form.email.trim().toLowerCase(),
        },
      });
      setSuccessMsg("Cuenta creada con éxito. Redirigiendo a inicio de sesión...");
      setTimeout(() => {
        if (onSuccessRegister) {
          onSuccessRegister(form.email.trim().toLowerCase());
        }
        onClose();
      }, 1100);
    } catch (err) {
      setServerError(err.message || "No se pudo completar el registro.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-amber-50 text-stone-900 shadow-2xl border border-amber-500/40 my-8 overflow-hidden">
        <div className="flex items-center justify-between bg-red-950 text-amber-50 px-6 py-4 border-b border-amber-500/30">
          <div>
            <h2 id="register-modal-title" className="text-xl font-extrabold text-amber-300">
              Registro de Cliente
            </h2>
            <p className="text-xs text-amber-100/80">
              Crea tu cuenta en Latinoamericanos con validaciones en tiempo real
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de registro"
            className="h-9 w-9 rounded-lg bg-red-900 hover:bg-amber-500 hover:text-stone-950 flex items-center justify-center font-bold transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {serverError && (
            <div className="whitespace-pre-line rounded-lg bg-red-100 border border-red-400 text-red-800 px-4 py-2.5 text-sm font-medium">
              {serverError}
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg bg-emerald-100 border border-emerald-400 text-emerald-900 px-4 py-2.5 text-sm font-semibold">
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Nombre *
              </label>
              <input
                type="text"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ej. Laura"
                minLength={2}
                maxLength={20}
                className={getInputClass("nombre")}
              />
              {touched.nombre && errors.nombre && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.nombre}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Apellido *
              </label>
              <input
                type="text"
                name="apellido"
                value={form.apellido}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ej. Gómez"
                minLength={2}
                maxLength={20}
                className={getInputClass("apellido")}
              />
              {touched.apellido && errors.apellido && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.apellido}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Tipo de documento *
              </label>
              <select
                name="tipo_documento"
                value={form.tipo_documento}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClass("tipo_documento")}
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="TI">Tarjeta de Identidad (TI)</option>
                <option value="PAS">Pasaporte (PAS)</option>
                <option value="NIT">NIT</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Número de documento *
              </label>
              <input
                type="text"
                name="numero_documento"
                value={form.numero_documento}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ej. 1020304050"
                minLength={5}
                maxLength={30}
                className={getInputClass("numero_documento")}
              />
              {touched.numero_documento && errors.numero_documento && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.numero_documento}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Dirección *
              </label>
              <input
                type="text"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ej. Calle 45 # 12-30"
                minLength={5}
                maxLength={200}
                className={getInputClass("direccion")}
              />
              {touched.direccion && errors.direccion && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.direccion}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Teléfono *
              </label>
              <input
                type="text"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Ej. 3009876543"
                minLength={7}
                maxLength={25}
                className={getInputClass("telefono")}
              />
              {touched.telefono && errors.telefono && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.telefono}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
              Correo electrónico *
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="cliente@correo.com"
              maxLength={150}
              className={getInputClass("email")}
            />
            {touched.email && errors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium">{errors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Contraseña *
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Mínimo 10 caracteres"
                minLength={10}
                maxLength={128}
                className={getInputClass("password")}
              />
              {touched.password && errors.password && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                Confirmación de contraseña *
              </label>
              <input
                type="password"
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Repite la contraseña"
                minLength={10}
                maxLength={128}
                className={getInputClass("confirm_password")}
              />
              {touched.confirm_password && errors.confirm_password && (
                <p className="mt-1 text-xs text-red-600 font-medium">{errors.confirm_password}</p>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 p-3.5">
            <p className="text-xs font-bold text-stone-700 mb-2">
              Requisitos mínimos de seguridad de contraseña:
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              <li className={passwordRules.minLength ? "text-emerald-700 font-semibold" : "text-stone-500"}>
                {passwordRules.minLength ? "✓" : "•"} Mínimo 10 caracteres
              </li>
              <li className={passwordRules.hasUpper ? "text-emerald-700 font-semibold" : "text-stone-500"}>
                {passwordRules.hasUpper ? "✓" : "•"} Al menos una mayúscula
              </li>
              <li className={passwordRules.hasLower ? "text-emerald-700 font-semibold" : "text-stone-500"}>
                {passwordRules.hasLower ? "✓" : "•"} Al menos una minúscula
              </li>
              <li className={passwordRules.hasNumber ? "text-emerald-700 font-semibold" : "text-stone-500"}>
                {passwordRules.hasNumber ? "✓" : "•"} Al menos un número
              </li>
            </ul>
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                name="acepta_tratamiento_datos"
                checked={form.acepta_tratamiento_datos}
                onChange={handleChange}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-red-800 focus:ring-amber-500"
              />
              <span>
                Acepto la <strong>política de tratamiento de datos personales</strong> de
                Latinoamericanos conforme a la normativa vigente. *
              </span>
            </label>
            {touched.acepta_tratamiento_datos && errors.acepta_tratamiento_datos && (
              <p className="mt-1 text-xs text-red-600 font-medium">
                {errors.acepta_tratamiento_datos}
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-sm font-semibold bg-stone-200 hover:bg-stone-300 text-stone-800 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-bold bg-red-800 hover:bg-red-700 disabled:opacity-60 text-amber-200 shadow transition cursor-pointer"
            >
              {submitting ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}