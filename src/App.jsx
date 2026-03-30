import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layouts
import Layout from './components/layout/Layout.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';

// Public pages
import HomePage from './pages/HomePage.jsx';
import ShopPage from './pages/ShopPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import { OrderConfirmationPage, OrderTrackingPage } from './pages/OrderPages.jsx';
import { AboutPage, ContactPage } from './pages/StaticPages.jsx';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import { AdminOrders, AdminOrderDetail } from './pages/admin/AdminOrders.jsx';
import { AdminProducts, AdminProductForm } from './pages/admin/AdminProducts.jsx';
import { AdminCustomers, AdminSettings } from './pages/admin/AdminCustomersSettings.jsx';

// Auth guard
import { useAdminStore } from './store/index.js';

function RequireAdmin({ children }) {
  const token = useAdminStore(s => s.token);
  return token ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: 'DM Sans, system-ui, sans-serif',
            fontSize: '13px',
            borderRadius: '2px',
            border: '1px solid #e8ddd0',
          },
          success: { iconTheme: { primary: '#2d4a3e', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#c4622d', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* ── Public ──────────────────────── */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/:slug" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="order-confirmation" element={<OrderConfirmationPage />} />
          <Route path="track-order" element={<OrderTrackingPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>

        {/* ── Admin auth ──────────────────── */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ── Admin protected ─────────────── */}
        <Route path="/admin" element={
          <RequireAdmin><AdminLayout /></RequireAdmin>
        }>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"       element={<AdminDashboard />} />
          <Route path="orders"          element={<AdminOrders />} />
          <Route path="orders/:id"      element={<AdminOrderDetail />} />
          <Route path="products"        element={<AdminProducts />} />
          <Route path="products/new"    element={<AdminProductForm />} />
          <Route path="products/:id/edit" element={<AdminProductForm />} />
          <Route path="customers"       element={<AdminCustomers />} />
          <Route path="settings"        element={<AdminSettings />} />
        </Route>

        {/* ── Catch-all ───────────────────── */}
        <Route path="*" element={
          <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center px-4">
            <p className="font-display text-[80px] text-sand leading-none">404</p>
            <h1 className="font-display text-3xl text-charcoal">Page Not Found</h1>
            <p className="text-brown">The page you're looking for doesn't exist.</p>
            <a href="/" className="btn-primary mt-4">Back to Home</a>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}
