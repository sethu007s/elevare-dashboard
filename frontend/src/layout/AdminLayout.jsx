import React from "react";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopbar from "../components/admin/AdminTopbar";

const AdminLayout = ({ children, onLogout }) => {
  return (
    <div className="flex bg-gray-100 min-h-screen">

      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-64">

        {/* Topbar */}
        <AdminTopbar onLogout={onLogout} />

        {/* Page Content */}
        <div className="pt-20 px-6 pb-10">
          {children}
        </div>

      </div>

    </div>
  );
};

export default AdminLayout;
