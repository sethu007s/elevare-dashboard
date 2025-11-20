import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  // While checking token → show small loader
  if (loading) return <p>Loading...</p>;

  // If no user → redirect to login
  if (!user) return <Navigate to="/login" replace />;

  // Check admin role
  if (user.role !== "admin") return <Navigate to="/unauthorized" replace />;

  // If admin → allow access
  return children;
}
