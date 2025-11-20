// src/components/CertificateButton.jsx
import React, { useState } from "react";
import axiosClient from "../api/axiosClient";

export default function CertificateButton({ studentId, courseId, onDone }) {
  const [loading, setLoading] = useState(false);

  const generateCert = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.post("/api/certificates/generate", {
        student_id: studentId,
        course_id: courseId
      });

      const { download_url, cert_number, certificate_id } = res.data;
      // optionally call onDone with metadata
      onDone && onDone(res.data);

      // auto-download
      window.open(download_url, "_blank");
    } catch (err) {
      console.error("Certificate generation failed", err);
      alert(err?.response?.data?.msg || "Failed to generate certificate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={generateCert}
      className="bg-blue-600 text-white px-4 py-2 rounded"
      disabled={loading}
    >
      {loading ? "Generating..." : "Generate Certificate"}
    </button>
  );
}
