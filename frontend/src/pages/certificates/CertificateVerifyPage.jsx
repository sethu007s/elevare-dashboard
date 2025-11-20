import React from "react";
import { useParams } from "react-router-dom";

export default function CertificateVerifyPage() {
  const { certNumber } = useParams();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Verify Certificate</h1>
      <p>Verifying certificate number: {certNumber}</p>
    </div>
  );
}
