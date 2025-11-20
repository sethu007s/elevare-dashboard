// src/pages/admin/RoleManagement.jsx
import React, { useEffect, useState } from "react";
import { Typography, Button } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import RolesService from "../../services/RolesService.jsx";

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);

  const fetchRoles = () => {
    RolesService.getAll().then(res => setRoles(res.data));
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const columns = [
    { title: "Role ID", field: "id" },
    { title: "Role Name", field: "name" },
    { title: "Description", field: "description" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Roles & Permissions</Typography>
      <DataTable title="Roles" data={roles} columns={columns} />
      <Button variant="contained" color="primary" className="mt-4">Add Role</Button>
    </div>
  );
};

export default RoleManagement;
