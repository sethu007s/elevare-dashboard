import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import { Typography } from "@mui/material";
import CertificatesService from "../../services/CertificatesService.js";
import DataTable from "../../components/DataTable.jsx";

const AdminCertificates = () => {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    CertificatesService.getAll().then((res) => setCertificates(res.data));
  }, []);

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>Certificates</Typography>
        <DataTable
          data={certificates}
          columns={[
            { title: "Student Name", field: "student_name" },
            { title: "Course Name", field: "course_name" },
            { title: "Issued On", field: "issued_at" },
            { title: "Certificate ID", field: "certificate_id" },
          ]}
        />
      </div>
    </SidebarLayout>
  );
};

export default AdminCertificates;
