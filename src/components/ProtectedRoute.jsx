import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageLoader from "./PageLoader"; // <-- Import komponen baru

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Ganti teks <p>Memuat...</p> dengan komponen PageLoader
  if (loading) return <PageLoader />;

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}