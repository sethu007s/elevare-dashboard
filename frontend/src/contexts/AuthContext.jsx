import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../services/axios.js"; // Your axios instance with baseURL

// Create Context
const AuthContext = createContext();

// Hook for components to use auth context
export const useAuth = () => useContext(AuthContext);

// Provider component
export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    // Load user from localStorage if exists
    const stored = localStorage.getItem("auth_user");
    return stored ? JSON.parse(stored) : null;
  });

  const [loading, setLoading] = useState(false);

  // Login function
  const login = async (identifier, password) => {
    try {
      setLoading(true);
      const res = await axios.post("/api/login", { identifier, password });
      const token = res.data.access_token;
      const userData = { id: res.data.user_id, token };

      // Save token and user info in localStorage
      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_user", JSON.stringify(userData));

      setUser(userData);
      setLoading(false);

      return { success: true };
    } catch (err) {
      setLoading(false);
      console.error("Login error:", err.response?.data || err.message);
      return { success: false, message: err.response?.data?.msg || "Login failed" };
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setUser(null);
    navigate("/login");
  };

  // Auto set axios header
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, [user]);

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
