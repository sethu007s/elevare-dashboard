// src/pages/admin/AuditLogs.jsx
import React, { useEffect, useState } from "react";
import { Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import AuditService from "../../services/AuditService.jsx";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    AuditService.getAll().then(res => setLogs(res.data));
  }, []);

  const columns = [
    { title: "Log ID", field: "id" },
    { title: "Action", field: "action" },
    { title: "Performed By", field: "performed_by" },
    { title: "Timestamp", field: "timestamp", type: "datetime" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Audit Logs</Typography>
      <DataTable title="Audit Logs" data={logs} columns={columns} />
    </div>
  );
};

export default AuditLogs;
