import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import CertificatesService from "../../services/CertificatesService.js";
import { Typography, Grid, Paper, Button } from "@mui/material";

const StudentCertificates = () => {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    CertificatesService.getMyCertificates().then((res) => setCertificates(res.data));
  }, []);

  const downloadPDF = (id) => {
    CertificatesService.downloadCertificate(id);
  };

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>My Certificates</Typography>
        <Grid container spacing={3}>
          {certificates.map((cert) => (
            <Grid item xs={12} sm={6} md={4} key={cert.id}>
              <Paper className="p-4 flex justify-between items-center">
                <div>
                  <Typography variant="h6">{cert.course_name}</Typography>
                  <Typography variant="body2">Issued: {cert.issued_at}</Typography>
                </div>
                <Button variant="contained" onClick={() => downloadPDF(cert.id)}>Download</Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </div>
    </SidebarLayout>
  );
};

export default StudentCertificates;
