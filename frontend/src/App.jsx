// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Layouts
import SidebarLayout from "./layouts/SidebarLayout.jsx";

// Admin Pages
import Dashboard from "./pages/dashboard/Dashboard.jsx";
import AdminCourses from "./pages/admin/Courses.jsx";
import AdminStudents from "./pages/admin/Students.jsx";
import Enrollments from "./pages/admin/Enrollments.jsx";
import Certificates from "./pages/admin/Certificates.jsx";
import CertificateViewer from "./pages/certificates/CertificateViewer.jsx";
import Payments from "./pages/admin/Payments.jsx";
import Settings from "./pages/admin/Settings.jsx";
import RoleManagement from "./pages/admin/RoleManagement.jsx";
import AuditLogs from "./pages/admin/AuditLogs.jsx";

// Auth Pages
import LoginPage from "./pages/auth/Login.jsx";
import RegisterPage from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";

// Context & Routes
import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Admin Protected Routes */}
          <Route path="/" element={<ProtectedRoute><SidebarLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
            <Route path="courses" element={<AdminRoute><AdminCourses /></AdminRoute>} />
            <Route path="students" element={<AdminRoute><AdminStudents /></AdminRoute>} />
            <Route path="enrollments" element={<AdminRoute><Enrollments /></AdminRoute>} />
            <Route path="certificates" element={<AdminRoute><Certificates /></AdminRoute>} />
            <Route path="certificates/view/:id" element={<AdminRoute><CertificateViewer /></AdminRoute>} />
            <Route path="payments" element={<AdminRoute><Payments /></AdminRoute>} />
            <Route path="settings" element={<AdminRoute><Settings /></AdminRoute>} />
            <Route path="roles" element={<AdminRoute><RoleManagement /></AdminRoute>} />
            <Route path="audit-logs" element={<AdminRoute><AuditLogs /></AdminRoute>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
