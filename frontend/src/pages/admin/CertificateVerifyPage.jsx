import React, { useState } from "react";
import { verifyCertificate } from "../../api/CertificateService";

export default function CertificateVerifyPage() {
  const [certNumber, setCertNumber] = useState("");
  const [result, setResult] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const res = await verifyCertificate(certNumber);
      setResult({ valid: true, data: res.data });
    } catch (err) {
      setResult({ valid: false });
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Verify Certificate</h2>
      <form onSubmit={handleVerify} className="space-y-4">
        <input
          type="text"
          placeholder="Enter Certificate Number"
          value={certNumber}
          onChange={(e) => setCertNumber(e.target.value)}
          className="input w-full"
          required
        />
        <button type="submit" className="btn btn-primary w-full">Verify</button>
      </form>
      {result && result.valid && (
        <div className="mt-4 p-4 border rounded bg-green-100">
          <p>✅ Certificate is valid!</p>
          <p><strong>Student:</strong> {result.data.student_name}</p>
          <p><strong>Course:</strong> {result.data.course_name}</p>
          <p><strong>Issue Date:</strong> {result.data.issue_date}</p>
        </div>
      )}
      {result && result.valid === false && (
        <div className="mt-4 p-4 border rounded bg-red-100">
          ❌ Certificate is invalid or not found
        </div>
      )}
    </div>
  );
}
