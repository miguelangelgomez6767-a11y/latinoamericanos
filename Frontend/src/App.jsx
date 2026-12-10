import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import Carousel from "./components/Carousel";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import About from "./pages/About";
import Catalog from "./pages/Catalog";
import ContactPage from "./pages/Contact";
import CustomerDashboard from "./pages/CustomerDashboard";
import ProductDetail from "./pages/ProductDetail";
import Services from "./pages/Services";
import ShoppingCart from "./pages/ShoppingCart";
import Checkout from "./pages/Checkout";
import PaymentResult from "./pages/PaymentResult";
import ResetPassword from "./pages/ResetPassword";
import ChatBot from "./components/ChatBot";
import useAuthSession from "./hooks/useAuthSession";
import useCart from "./hooks/useCart";

function RoleRoute({ usuario, allowedRole, children }) {
  if (!usuario) return <Navigate to="/login" replace />;
  const roleName = usuario.rol_nombre?.toLowerCase();
  if (roleName === allowedRole) return children;
  if (roleName === "cliente") return <Navigate to="/mi-cuenta" replace />;
  if (roleName === "empleado") return <Navigate to="/empleado" replace />;
  if (roleName === "administrador") return <Navigate to="/admin" replace />;
  return <Navigate to="/" replace />;
}

function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-red-950">
          Sabores de Latinoamérica
        </h1>
        <p className="text-sm sm:text-base text-stone-600">
          Explora nuestra selección de platos tradicionales y experiencias gastronómicas.
        </p>
      </div>
      <Carousel />
    </div>
  );
}

export default function App() {
  const { user, acceptLogin, logout } = useAuthSession();
  const cart = useCart();

  return (
    <BrowserRouter>
      <AppContent
        usuario={user}
        onLogout={logout}
        cartItems={cart.items}
        addToCart={cart.addItem}
        updateCartQuantity={cart.updateQuantity}
        removeFromCart={cart.removeItem}
        clearCart={cart.clear}
        onLoginSuccess={acceptLogin}
        cartCount={cart.count}
      />
    </BrowserRouter>
  );
}

function AppContent({
  usuario,
  onLogout,
  cartItems,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  onLoginSuccess,
  cartCount,
}) {
  const { pathname } = useLocation();
  const isStaffArea = pathname.startsWith("/admin") || pathname.startsWith("/empleado");

  return (
    <div className={`min-h-screen bg-amber-50 text-stone-900 ${isStaffArea ? "" : "flex flex-col"}`}>
      {!isStaffArea && <Navbar usuario={usuario} onLogout={onLogout} cartCount={cartCount} />}

      <div className={isStaffArea ? "" : "flex-1 pt-16"}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/catalogo"
              element={
                <Catalog
                  usuario={usuario}
                  cartItems={cartItems}
                  onAddToCart={addToCart}
                  onUpdateCartQuantity={updateCartQuantity}
                  onRemoveFromCart={removeFromCart}
                  onClearCart={clearCart}
                />
              }
            />
            <Route
              path="/productos/:productId"
              element={<ProductDetail onAddToCart={addToCart} />}
            />
            <Route path="/servicios" element={<Services />} />
            <Route
              path="/carrito"
              element={<ShoppingCart cartItems={cartItems} onUpdateCartQuantity={updateCartQuantity} onRemoveFromCart={removeFromCart} />}
            />
            <Route
              path="/checkout"
              element={
                <RoleRoute usuario={usuario} allowedRole="cliente">
                  <Checkout
                    usuario={usuario}
                    cartItems={cartItems}
                    onClearCart={clearCart}
                  />
                </RoleRoute>
              }
            />
            <Route
              path="/pago/resultado"
              element={<PaymentResult />}
            />
            <Route path="/quienes-somos" element={<About />} />
            <Route path="/contacto" element={<ContactPage />} />
            <Route path="/login" element={<Login onLoginSuccess={onLoginSuccess} />} />
            <Route path="/restablecer-contrasena" element={<ResetPassword />} />
            <Route
              path="/recuperar-contrasena"
              element={<Login onLoginSuccess={onLoginSuccess} initialRecover={true} />}
            />
            <Route
              path="/mi-cuenta"
              element={
                <RoleRoute usuario={usuario} allowedRole="cliente">
                  <CustomerDashboard usuario={usuario} />
                </RoleRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <RoleRoute usuario={usuario} allowedRole="administrador">
                  <AdminDashboard usuario={usuario} />
                </RoleRoute>
              }
            />
            <Route
              path="/empleado"
              element={
                <RoleRoute usuario={usuario} allowedRole="empleado">
                  <AdminDashboard usuario={usuario} />
                </RoleRoute>
              }
            />
          </Routes>
      </div>

      {!isStaffArea && <Footer />}
      {!isStaffArea && <WhatsAppButton />}
      {!isStaffArea && <ChatBot />}
    </div>
  );
}