import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  // Show a loading screen while checking token
  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Checking authentication...
      </div>
    );
  }

  // If no user → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Role-based access (optional)
  if (roles && !roles.includes(user?.role)) {
    return (
      <div className="w-full h-screen flex items-center justify-center text-red-500 text-xl">
        ❌ Access Denied — You don't have permission to view this page.
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
