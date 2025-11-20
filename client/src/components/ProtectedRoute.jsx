import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("authToken");
  const expiry = localStorage.getItem("expiry");

  // ⏰ Check expiry on each render
  useEffect(() => {
    if (expiry && Date.now() > parseInt(expiry)) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("expiry");
      window.location.href = "/login";
    }

    const timer = setInterval(() => {
      if (expiry && Date.now() > parseInt(expiry)) {
        localStorage.removeItem("authToken");
        localStorage.removeItem("expiry");
        window.location.href = "/login";
      }
    }, 60000); // Check every 60 seconds

    return () => clearInterval(timer);
  }, [expiry]);

  if (!token) return <Navigate to="/login" replace />;

  return children;
}
