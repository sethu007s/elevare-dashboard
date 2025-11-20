import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  // Check authentication first
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Only allow role_id === 1 (admin)
  if (user?.role_id !== 1) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default AdminRoute;
