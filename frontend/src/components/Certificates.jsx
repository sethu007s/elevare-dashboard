// src/pages/admin/Certificates.jsx
import React, { useEffect, useState } from "react";
import { Button, Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import CertificatesService from "../../services/CertificatesService.jsx";

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);

  const fetchCertificates = () => {
    CertificatesService.getAll().then(res => setCertificates(res.data));
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const columns = [
    { title: "Certificate ID", field: "id" },
    { title: "Student Name", field: "student_name" },
    { title: "Course Name", field: "course_name" },
    { title: "Issued On", field: "issued_at", type: "date" },
    { title: "Download", field: "file_url", render: rowData => <a href={rowData.file_url} target="_blank" rel="noreferrer">Download</a> }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Certificates</Typography>
      <DataTable title="All Certificates" data={certificates} columns={columns} />
    </div>
  );
};

export default Certificates;
