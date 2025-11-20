// src/pages/certificates/CertificateViewer.jsx
import React from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Typography, Box } from "@mui/material";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const CertificateViewer = ({ fileUrl }) => {
  return (
    <Box className="p-4">
      <Typography variant="h5" gutterBottom>Certificate Preview</Typography>
      {fileUrl ? (
        <Document file={fileUrl}>
          <Page pageNumber={1} />
        </Document>
      ) : (
        <Typography>No certificate selected</Typography>
      )}
    </Box>
  );
};

export default CertificateViewer;
