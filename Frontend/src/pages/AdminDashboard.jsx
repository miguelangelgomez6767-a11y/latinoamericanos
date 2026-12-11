import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { DISH_IMAGE_OPTIONS } from "../services/catalog";
import AdminOrders from "./AdminOrders";
import AdminServices from "./AdminServices";
import { isValidPersonName } from "../validation";

const INITIAL_PLATO_FORM = {
  nombre: "",
  pais: "Colombia",
  categoria: "Plato fuerte",
  precio: "",
  descripcion: "",
  imagen_url: "bandeja-paisa.jpg",
  activo: true,
};

const INITIAL_USER_FORM = {
  nombre: "",
  apellido: "",
  tipo_documento: "CC",
  numero_documento: "",
  direccion: "",
  telefono: "",
  email: "",
  password: "",
  rol_id: "",
  activo: true,
};

const INITIAL_ROLE_FORM = {
  nombre: "",
  descripcion: "",
  activo: true,
  permiso_ids: [],
};

export default function AdminDashboard({ usuario }) {
  const roleName = (usuario?.rol_nombre || "Cliente").toLowerCase();
  const permissions = new Set(usuario?.permisos || []);

  const canViewUsers =
    roleName === "administrador" ||
    permissions.has("usuarios.leer");
  const canCreateUser = roleName === "administrador" || permissions.has("usuarios.crear");
  const canUpdateUser =
    roleName === "administrador" || permissions.has("usuarios.actualizar");
  const canDeleteUser = roleName === "administrador" || permissions.has("usuarios.eliminar");
  const canManageUsers = canViewUsers || canCreateUser || canUpdateUser || canDeleteUser;
  const canManageRoles =
    roleName === "administrador" || permissions.has("roles.gestionar");
  const canManageOrders = roleName === "administrador" || roleName === "empleado";
  const canManageServices =
    roleName === "administrador" || permissions.has("servicios.gestionar");
  const canViewDishes = roleName === "administrador" || permissions.has("platos.leer");
  const canCreateDish =
    roleName === "administrador" || permissions.has("platos.crear");
  const canUpdateDish =
    roleName === "administrador" || permissions.has("platos.actualizar");
  const canDeleteDish =
    roleName === "administrador" || permissions.has("platos.eliminar");
  const roleTitle =
    roleName === "administrador"
      ? "Administración"
      : roleName === "empleado"
        ? "Operaciones"
        : "Espacio del cliente";

  const [activeTab, setActiveTab] = useState("platos");
  const [platos, setPlatos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permisos, setPermisos] = useState([]);

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", text: "" });

  // Estado formulario Plato (Crear / Editar)
  const [platoForm, setPlatoForm] = useState(INITIAL_PLATO_FORM);
  const [editingPlatoId, setEditingPlatoId] = useState(null);

  // Estado formulario Usuario (Crear)
  const [userForm, setUserForm] = useState(INITIAL_USER_FORM);
  const [roleForm, setRoleForm] = useState(INITIAL_ROLE_FORM);
  const [editingRoleId, setEditingRoleId] = useState(null);

  // Modal de confirmación antes de eliminar
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  const showAlert = (type, text) => {
    setAlert({ type, text });
  };

  const fetchPlatos = useCallback(async () => {
    const data = await apiRequest(`/platos?solo_activos=${roleName === "cliente"}`);
    setPlatos(data);
  }, [roleName]);

  const fetchUsuarios = useCallback(async () => {
    if (!canViewUsers) return;
    const data = await apiRequest("/usuarios");
    setUsuarios(data);
  }, [canViewUsers]);

  const fetchRolesAndPermissions = useCallback(async () => {
    if (!canManageRoles) return;
    const [rolesData, permsData] = await Promise.all([
      apiRequest("/roles"),
      apiRequest("/roles/permisos"),
    ]);
    setRoles(rolesData);
    setPermisos(permsData);
  }, [canManageRoles]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        await fetchPlatos();
        if (mounted && canViewUsers) await fetchUsuarios();
        if (mounted && canManageRoles) await fetchRolesAndPermissions();
      } catch (err) {
        if (mounted) showAlert("error", err.message || "Error al cargar datos.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [canManageRoles, canViewUsers, fetchPlatos, fetchRolesAndPermissions, fetchUsuarios]);

  // --- CRUD PLATOS ---
  const handlePlatoSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      const payload = {
        ...platoForm,
        precio: Number(platoForm.precio),
      };
      if (editingPlatoId) {
        await apiRequest(`/platos/${editingPlatoId}`, {
          method: "PUT",
          body: payload,
        });
        showAlert("success", "Plato actualizado correctamente.");
      } else {
        await apiRequest("/platos", {
          method: "POST",
          body: payload,
        });
        showAlert("success", "Plato creado correctamente.");
      }
      setPlatoForm(INITIAL_PLATO_FORM);
      setEditingPlatoId(null);
      await fetchPlatos();
    } catch (err) {
      showAlert("error", err.message || "No se pudo guardar el plato.");
    }
  };

  const handleTogglePlatoActive = async (plato) => {
    if (!canUpdateDish) {
      showAlert("error", "No tienes permiso para cambiar el estado de platos.");
      return;
    }
    try {
      await apiRequest(`/platos/${plato.id}`, {
        method: "PUT",
        body: { activo: !plato.activo },
      });
      showAlert(
        "success",
        `Plato "${plato.nombre}" marcado como ${!plato.activo ? "Activo" : "Inactivo"}.`
      );
      await fetchPlatos();
    } catch (err) {
      showAlert("error", err.message || "Error al actualizar estado.");
    }
  };

  const requestDeletePlato = (plato) => {
    setConfirmModal({
      open: true,
      title: "Confirmar eliminación de plato",
      message: `¿Seguro que deseas eliminar "${plato.nombre}"? Esta acción no se puede deshacer.`,
      onConfirm: async () => {
        try {
          await apiRequest(`/platos/${plato.id}`, { method: "DELETE" });
          showAlert("success", `Plato "${plato.nombre}" eliminado.`);
          await fetchPlatos();
        } catch (err) {
          showAlert("error", err.message || "No se pudo eliminar el plato.");
        } finally {
          setConfirmModal((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  // --- USUARIOS ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    if (!isValidPersonName(userForm.nombre) || !isValidPersonName(userForm.apellido)) {
      showAlert("error", "Nombre y apellido deben usar solo letras, espacios, guiones o apóstrofos.");
      return;
    }

    try {
      await apiRequest("/usuarios", {
        method: "POST",
        body: {
          ...userForm,
          nombre: userForm.nombre.trim(),
          apellido: userForm.apellido.trim(),
          rol_id: Number(
            userForm.rol_id ||
              roles.find((role) => role.nombre.toLowerCase() === "cliente")?.id ||
              roles[0]?.id
          ),
        },
      });
      showAlert("success", "Usuario creado correctamente.");
      setUserForm(INITIAL_USER_FORM);
      await fetchUsuarios();
    } catch (err) {
      showAlert("error", err.message || "Error al crear usuario.");
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    setAlert({ type: "", text: "" });
    try {
      if (editingRoleId) {
        await apiRequest(`/roles/${editingRoleId}`, {
          method: "PUT",
          body: {
            nombre: roleForm.nombre,
            descripcion: roleForm.descripcion,
            activo: roleForm.activo,
          },
        });
        showAlert("success", `Rol "${roleForm.nombre}" actualizado correctamente.`);
      } else {
        await apiRequest("/roles", {
          method: "POST",
          body: roleForm,
        });
        showAlert("success", `Rol "${roleForm.nombre}" creado correctamente.`);
      }
      setRoleForm(INITIAL_ROLE_FORM);
      setEditingRoleId(null);
      await fetchRolesAndPermissions();
    } catch (err) {
      showAlert("error", err.message || "No se pudo crear el rol.");
    }
  };

  const handleToggleRoleActive = async (rol) => {
    try {
      await apiRequest(`/roles/${rol.id}`, {
        method: "PUT",
        body: { activo: !rol.activo },
      });
      showAlert("success", `Rol "${rol.nombre}" ${rol.activo ? "desactivado" : "activado"}.`);
      await fetchRolesAndPermissions();
    } catch (err) {
      showAlert("error", err.message || "No se pudo cambiar el estado del rol.");
    }
  };

  const requestDeleteRole = (rol) => {
    setConfirmModal({
      open: true,
      title: "Confirmar eliminación de rol",
      message: `¿Seguro que deseas eliminar el rol "${rol.nombre}"?`,
      onConfirm: async () => {
        try {
          await apiRequest(`/roles/${rol.id}`, { method: "DELETE" });
          showAlert("success", `Rol "${rol.nombre}" eliminado.`);
          await fetchRolesAndPermissions();
        } catch (err) {
          showAlert("error", err.message || "No se pudo eliminar el rol.");
        } finally {
          setConfirmModal((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  const handleToggleUserActive = async (userItem) => {
    try {
      await apiRequest(`/usuarios/${userItem.id}`, {
        method: "PUT",
        body: { activo: !userItem.activo },
      });
      showAlert(
        "success",
        `Usuario ${userItem.email} ahora está ${!userItem.activo ? "Activo" : "Inactivo"}.`
      );
      await fetchUsuarios();
    } catch (err) {
      showAlert("error", err.message || "Error al actualizar usuario.");
    }
  };

  const handleChangeUserRole = async (userId, newRoleId) => {
    try {
      await apiRequest(`/usuarios/${userId}`, {
        method: "PUT",
        body: { rol_id: Number(newRoleId) },
      });
      showAlert("success", "Rol del usuario actualizado.");
      await fetchUsuarios();
    } catch (err) {
      showAlert("error", err.message || "Error al cambiar rol.");
    }
  };

  const requestDeleteUser = (userItem) => {
    setConfirmModal({
      open: true,
      title: "Confirmar eliminación de usuario",
      message: `¿Deseas eliminar al usuario ${userItem.nombre} ${userItem.apellido} (${userItem.email})?`,
      onConfirm: async () => {
        try {
          await apiRequest(`/usuarios/${userItem.id}`, { method: "DELETE" });
          showAlert("success", "Usuario eliminado.");
          await fetchUsuarios();
        } catch (err) {
          showAlert("error", err.message || "No se pudo eliminar el usuario.");
        } finally {
          setConfirmModal((prev) => ({ ...prev, open: false }));
        }
      },
    });
  };

  // --- ROLES Y PERMISOS ---
  const handleToggleRolePermission = async (rol, permisoId) => {
    const currentIds = (rol.permisos || []).map((p) => p.id);
    const exists = currentIds.includes(permisoId);
    const nextIds = exists
      ? currentIds.filter((id) => id !== permisoId)
      : [...currentIds, permisoId];

    try {
      await apiRequest(`/roles/${rol.id}`, {
        method: "PUT",
        body: { permiso_ids: nextIds },
      });
      showAlert("success", `Permisos del rol "${rol.nombre}" actualizados.`);
      await fetchRolesAndPermissions();
    } catch (err) {
      showAlert("error", err.message || "Error al actualizar permisos.");
    }
  };

  if (!usuario) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-amber-50">
        <div className="max-w-md rounded-2xl bg-white p-6 shadow border border-amber-500/30 text-center space-y-2">
          <h1 className="text-xl font-bold text-red-900">Acceso restringido</h1>
          <p className="text-sm text-stone-600">
            Debes iniciar sesión para acceder al panel administrativo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-amber-50">
      {/* Sidebar Fijo */}
      <aside className="w-full md:w-64 md:shrink-0 bg-stone-900 text-amber-50 border-r border-amber-500/20 md:sticky md:top-0 md:h-screen p-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="border-b border-stone-800 pb-3">
            <p className="text-xs uppercase tracking-wider text-amber-400 font-bold">
              {roleTitle}
            </p>
            <p className="text-sm font-semibold mt-1">
              {usuario.nombre} {usuario.apellido}
            </p>
            <span className="inline-block mt-1 px-2.5 py-0.5 text-xs rounded-full bg-red-900 text-amber-200 font-semibold">
              Rol: {usuario.rol_nombre || "Cliente"}
            </span>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
            {canViewDishes && (
              <button
                type="button"
                onClick={() => setActiveTab("platos")}
                className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition cursor-pointer whitespace-nowrap ${
                  activeTab === "platos"
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-200 hover:bg-stone-800"
                }`}
              >
                🍽️ {roleName === "cliente" ? "Catálogo" : "Gestión de Platos"}
              </button>
            )}

            {canManageOrders && (
              <button
                type="button"
                onClick={() => setActiveTab("pedidos")}
                className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition cursor-pointer whitespace-nowrap ${
                  activeTab === "pedidos"
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-200 hover:bg-stone-800"
                }`}
              >
                📦 Gestión de Pedidos
              </button>
            )}

            {canManageServices && (
              <button
                type="button"
                onClick={() => setActiveTab("servicios")}
                className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition cursor-pointer whitespace-nowrap ${
                  activeTab === "servicios"
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-200 hover:bg-stone-800"
                }`}
              >
                🍽️ Gestión de Servicios
              </button>
            )}

            {canManageUsers && (
              <button
                type="button"
                onClick={() => setActiveTab("usuarios")}
                className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition cursor-pointer whitespace-nowrap ${
                  activeTab === "usuarios"
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-200 hover:bg-stone-800"
                }`}
              >
                👥 Gestión de Usuarios
              </button>
            )}

            {canManageRoles && (
              <button
                type="button"
                onClick={() => setActiveTab("roles")}
                className={`px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition cursor-pointer whitespace-nowrap ${
                  activeTab === "roles"
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-200 hover:bg-stone-800"
                }`}
              >
                🔐 Roles y Permisos
              </button>
            )}
          </nav>
        </div>

        <div className="hidden md:block pt-4 border-t border-stone-800 text-xs text-stone-400">
          Permisos activos: <strong>{permissions.size}</strong>
        </div>
        <Link
          to="/"
          className="mt-4 block rounded-lg border border-amber-500/40 px-3.5 py-2.5 text-center text-sm font-semibold text-amber-100 transition hover:bg-stone-800"
        >
          Volver a mi página
        </Link>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumen del panel">
          <div className="rounded-2xl bg-gradient-to-br from-red-950 to-red-800 p-5 text-amber-50 shadow">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Panel</p>
            <h1 className="mt-1 text-xl font-extrabold">{roleTitle}</h1>
            <p className="mt-1 text-sm text-amber-50/75">
              Bienvenido, {usuario.nombre}
            </p>
          </div>
          {canViewDishes && (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {roleName === "cliente" ? "Platos disponibles" : "Platos registrados"}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-red-950">{platos.length}</p>
            </div>
          )}
          {canManageUsers && (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Usuarios
              </p>
              <p className="mt-2 text-3xl font-extrabold text-red-950">{usuarios.length}</p>
            </div>
          )}
          {canManageRoles && (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Roles</p>
              <p className="mt-2 text-3xl font-extrabold text-red-950">{roles.length}</p>
            </div>
          )}
        </section>

        {alert.text && (
          <div
            role={alert.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between ${
              alert.type === "error"
                ? "bg-red-100 border-red-400 text-red-800"
                : "bg-emerald-100 border-emerald-400 text-emerald-900"
            }`}
          >
            <span>{alert.text}</span>
            <button
              type="button"
              onClick={() => setAlert({ type: "", text: "" })}
              className="font-bold ml-4 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {loading && (
          <p className="text-sm text-stone-600 font-medium">Cargando información...</p>
        )}

        {activeTab === "pedidos" && canManageOrders && <AdminOrders />}
        {activeTab === "servicios" && canManageServices && <AdminServices />}

        {/* MÓDULO 1: PLATOS */}
        {activeTab === "platos" && canViewDishes && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-red-950">
                Catálogo y Gestión de Platos
              </h1>
              <p className="text-sm text-stone-600">
                Consulta, crea, edita, activa/inactiva o elimina platos según tus permisos.
              </p>
            </div>

            {(canCreateDish || (canUpdateDish && editingPlatoId)) && (
              <form
                onSubmit={handlePlatoSubmit}
                className="bg-white rounded-2xl p-5 shadow border border-stone-200 space-y-4"
              >
                <h2 className="text-base font-bold text-stone-800">
                  {editingPlatoId ? `Editando plato #${editingPlatoId}` : "Registrar nuevo plato"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Nombre del plato"
                    minLength={2}
                    maxLength={120}
                    value={platoForm.nombre}
                    onChange={(e) => setPlatoForm({ ...platoForm, nombre: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="País (Ej. Colombia)"
                    minLength={2}
                    maxLength={80}
                    value={platoForm.pais}
                    onChange={(e) => setPlatoForm({ ...platoForm, pais: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Categoría (Ej. Plato fuerte)"
                    minLength={2}
                    maxLength={60}
                    value={platoForm.categoria}
                    onChange={(e) => setPlatoForm({ ...platoForm, categoria: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    required
                    placeholder="Precio"
                    value={platoForm.precio}
                    onChange={(e) => setPlatoForm({ ...platoForm, precio: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Descripción del plato"
                  minLength={5}
                  maxLength={200}
                  value={platoForm.descripcion}
                  onChange={(e) => setPlatoForm({ ...platoForm, descripcion: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
                <label className="block text-sm font-medium text-stone-700">
                  Imagen del plato o combo
                  <select
                    value={platoForm.imagen_url}
                    onChange={(e) =>
                      setPlatoForm({ ...platoForm, imagen_url: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  >
                    {DISH_IMAGE_OPTIONS.map((option) => (
                      <option key={option.image} value={option.image}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                    <input
                      type="checkbox"
                      checked={platoForm.activo}
                      onChange={(e) => setPlatoForm({ ...platoForm, activo: e.target.checked })}
                    />
                    Plato activo
                  </label>
                  <div className="flex gap-2">
                    {editingPlatoId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlatoId(null);
                          setPlatoForm(INITIAL_PLATO_FORM);
                        }}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-stone-200 hover:bg-stone-300 cursor-pointer"
                      >
                        Cancelar edición
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg text-sm font-bold bg-red-800 hover:bg-red-700 text-amber-200 cursor-pointer"
                    >
                      {editingPlatoId ? "Guardar cambios" : "Crear plato"}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="bg-white rounded-2xl shadow border border-stone-200 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-100 text-stone-700 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Plato</th>
                    <th className="px-4 py-3">País</th>
                    <th className="px-4 py-3">Categoría</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {platos.map((plato) => (
                    <tr key={plato.id} className="hover:bg-amber-50/50">
                      <td className="px-4 py-3 font-semibold text-stone-900">{plato.nombre}</td>
                      <td className="px-4 py-3">{plato.pais}</td>
                      <td className="px-4 py-3">{plato.categoria}</td>
                      <td className="px-4 py-3 font-medium">
                        {Number(plato.precio) > 0
                          ? `$${Number(plato.precio).toLocaleString("es-CO")}`
                          : "Precio pendiente"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            plato.activo
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-600"
                          }`}
                        >
                          {plato.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        {canUpdateDish && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPlatoId(plato.id);
                                setPlatoForm({
                                  nombre: plato.nombre,
                                  pais: plato.pais,
                                  categoria: plato.categoria,
                                  precio: plato.precio,
                                  descripcion: plato.descripcion,
                                  imagen_url: plato.imagen_url || "",
                                  activo: plato.activo,
                                });
                              }}
                              className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePlatoActive(plato)}
                              className="px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold cursor-pointer"
                            >
                              {plato.activo ? "Desactivar" : "Activar"}
                            </button>
                          </>
                        )}
                        {canDeleteDish && (
                          <button
                            type="button"
                            onClick={() => requestDeletePlato(plato)}
                            className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 text-xs font-semibold cursor-pointer"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MÓDULO 2: USUARIOS */}
        {activeTab === "usuarios" && canManageUsers && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-red-950">Gestión de Usuarios</h1>
              <p className="text-sm text-stone-600">
                Administra cuentas, roles asignados y estados activos/inactivos.
              </p>
            </div>

            {canCreateUser && (
              <form
                onSubmit={handleCreateUser}
                className="bg-white rounded-2xl p-5 shadow border border-stone-200 space-y-4"
              >
                <h2 className="text-base font-bold text-stone-800">Crear nuevo usuario</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nombre"
                    minLength={2}
                    maxLength={20}
                    value={userForm.nombre}
                    onChange={(e) => setUserForm({ ...userForm, nombre: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Apellido"
                    minLength={2}
                    maxLength={20}
                    value={userForm.apellido}
                    onChange={(e) => setUserForm({ ...userForm, apellido: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Documento"
                    minLength={5}
                    maxLength={30}
                    value={userForm.numero_documento}
                    onChange={(e) =>
                      setUserForm({ ...userForm, numero_documento: e.target.value })
                    }
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Teléfono"
                    minLength={7}
                    maxLength={25}
                    value={userForm.telefono}
                    onChange={(e) => setUserForm({ ...userForm, telefono: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Dirección"
                    minLength={5}
                    maxLength={200}
                    value={userForm.direccion}
                    onChange={(e) => setUserForm({ ...userForm, direccion: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Correo electrónico"
                    maxLength={150}
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Contraseña (10+ caracteres, mayúscula, minúscula y número)"
                    minLength={10}
                    maxLength={128}
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={
                      userForm.rol_id ||
                      roles.find((role) => role.nombre.toLowerCase() === "cliente")?.id ||
                      ""
                    }
                    onChange={(e) => setUserForm({ ...userForm, rol_id: e.target.value })}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id} disabled={!role.activo}>
                        {role.nombre}{role.activo ? "" : " (inactivo)"}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={userForm.activo}
                    onChange={(e) => setUserForm({ ...userForm, activo: e.target.checked })}
                  />
                  Usuario activo
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-bold bg-red-800 hover:bg-red-700 text-amber-200 cursor-pointer"
                >
                  Registrar usuario
                </button>
              </form>
            )}

            {canViewUsers && <div className="bg-white rounded-2xl shadow border border-stone-200 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-100 text-stone-700 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Usuario</th>
                    <th className="px-4 py-3">Correo</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-semibold">
                        {u.nombre} {u.apellido}
                      </td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3">
                        {canUpdateUser && roles.length > 0 ? (
                          <select
                            value={u.rol_id}
                            onChange={(e) => handleChangeUserRole(u.id, e.target.value)}
                            className="rounded border border-stone-300 px-2 py-1 text-xs"
                          >
                            {roles.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.nombre}
                              </option>
                            ))}
                          </select>
                        ) : (
                          u.rol_nombre
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            u.activo
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-600"
                          }`}
                        >
                          {u.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        {canUpdateUser && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleUserActive(u)}
                              className="px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-xs font-semibold cursor-pointer"
                            >
                              {u.activo ? "Desactivar" : "Activar"}
                            </button>
                            {canDeleteUser && <button
                              type="button"
                              onClick={() => requestDeleteUser(u)}
                              className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 text-xs font-semibold cursor-pointer"
                            >
                              Eliminar
                            </button>}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>}
            {!canViewUsers && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700">
                Tienes permisos de usuarios, pero no acceso de lectura al listado.
              </p>
            )}
          </div>
        )}

        {/* MÓDULO 3: ROLES Y PERMISOS */}
        {activeTab === "roles" && canManageRoles && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-red-950">Roles y Permisos</h1>
              <p className="text-sm text-stone-600">
                Crea roles, asigna permisos y activa o desactiva el acceso.
              </p>
            </div>

            <form
              onSubmit={handleCreateRole}
              className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow"
            >
              <h2 className="text-base font-bold text-stone-800">
                {editingRoleId ? `Editando rol #${editingRoleId}` : "Crear rol"}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="Nombre del rol"
                    value={roleForm.nombre}
                    onChange={(e) => setRoleForm({ ...roleForm, nombre: e.target.value })}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-stone-500">{roleForm.nombre.length}/50 caracteres</p>
                </div>
                <div>
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="Descripción (opcional)"
                    value={roleForm.descripcion || ""}
                    onChange={(e) => setRoleForm({ ...roleForm, descripcion: e.target.value })}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-stone-500">{(roleForm.descripcion || "").length}/200 caracteres</p>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {permisos.map((permiso) => (
                  <label key={permiso.id} className="flex items-center gap-2 text-xs text-stone-700">
                    <input
                      type="checkbox"
                      checked={roleForm.permiso_ids.includes(permiso.id)}
                      onChange={(e) =>
                        setRoleForm((prev) => ({
                          ...prev,
                          permiso_ids: e.target.checked
                            ? [...prev.permiso_ids, permiso.id]
                            : prev.permiso_ids.filter((id) => id !== permiso.id),
                        }))
                      }
                    />
                    <span>{permiso.codigo}</span>
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={roleForm.activo}
                    onChange={(e) => setRoleForm({ ...roleForm, activo: e.target.checked })}
                  />
                  Rol activo
                </label>
                <div className="flex gap-2">
                  {editingRoleId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoleId(null);
                        setRoleForm(INITIAL_ROLE_FORM);
                      }}
                      className="rounded-lg bg-stone-200 px-4 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-300"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    type="submit"
                    className="rounded-lg bg-red-800 px-4 py-2 text-sm font-bold text-amber-100 hover:bg-red-700"
                  >
                    {editingRoleId ? "Guardar cambios" : "Crear rol"}
                  </button>
                </div>
              </div>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {roles.map((rol) => {
                const assignedIds = new Set((rol.permisos || []).map((p) => p.id));
                return (
                  <div
                    key={rol.id}
                    className="bg-white rounded-2xl p-5 shadow border border-stone-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">{rol.nombre}</h2>
                        <p className="text-xs text-stone-500">{rol.descripcion}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                        {rol.activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoleId(rol.id);
                          setRoleForm({
                            nombre: rol.nombre,
                            descripcion: rol.descripcion || "",
                            activo: rol.activo,
                            permiso_ids: (rol.permisos || []).map((permiso) => permiso.id),
                          });
                        }}
                        className="rounded bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-200"
                      >
                        Editar rol
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRoleActive(rol)}
                        className="rounded bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-800 hover:bg-stone-200"
                      >
                        {rol.activo ? "Desactivar rol" : "Activar rol"}
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteRole(rol)}
                        className="rounded bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-200"
                      >
                        Eliminar rol
                      </button>
                    </div>

                    <div className="pt-2 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {permisos.map((perm) => (
                        <label
                          key={perm.id}
                          className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={assignedIds.has(perm.id)}
                            onChange={() => handleToggleRolePermission(rol, perm.id)}
                          />
                          <span>
                            <strong>{perm.codigo}</strong> — {perm.modulo}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Modal de Confirmación antes de Eliminar */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-red-300 space-y-4">
            <h3 className="text-lg font-extrabold text-red-900">{confirmModal.title}</h3>
            <p className="text-sm text-stone-600">{confirmModal.message}</p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-stone-200 hover:bg-stone-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-lg text-sm font-bold bg-red-700 hover:bg-red-800 text-white cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}