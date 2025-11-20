import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import { Typography } from "@mui/material";
import AuditService from "../../services/AuditService.js";
import DataTable from "../../components/DataTable.jsx";

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    AuditService.getAll().then((res) => setLogs(res.data));
  }, []);

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>Audit Logs</Typography>
        <DataTable
          data={logs}
          columns={[
            { title: "Action", field: "action" },
            { title: "User", field: "user_name" },
            { title: "Timestamp", field: "timestamp" },
            { title: "Details", field: "details" },
          ]}
        />
      </div>
    </SidebarLayout>
  );
};

export default AdminAuditLogs;
