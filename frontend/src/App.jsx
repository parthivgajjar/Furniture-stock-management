
import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { useAuth } from "./context/useAuth";

function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-6">Checking your account...</div>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-6">Checking your account...</div>;
  }

  return user ? <Navigate to="/" replace /> : children;
}

function InventoryLayout() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-64 min-w-0">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />

      <Route element={<RequireAuth />}>
        <Route element={<InventoryLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="add-product" element={<AddProduct />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
