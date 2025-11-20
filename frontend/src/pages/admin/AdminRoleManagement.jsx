import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import { Typography } from "@mui/material";
import UsersService from "../../services/UsersService.js";
import DataTable from "../../components/DataTable.jsx";

const AdminRoleManagement = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    UsersService.getAll().then((res) => setUsers(res.data));
  }, []);

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>Role Management</Typography>
        <DataTable
          data={users}
          columns={[
            { title: "Username", field: "username" },
            { title: "Full Name", field: "full_name" },
            { title: "Email", field: "email" },
            { title: "Role ID", field: "role_id" },
            { title: "Active", field: "is_active" },
          ]}
        />
      </div>
    </SidebarLayout>
  );
};

export default AdminRoleManagement;
