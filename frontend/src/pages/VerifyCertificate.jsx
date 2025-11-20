import React, { useState } from "react";
import API from "../services/api";

export default function VerifyCertificate() {
  const [certNo, setCertNo] = useState("");
  const [result, setResult] = useState(null);

  const verify = async () => {
    try {
      const res = await API.get(`/verify/${certNo}`);
      setResult(res.data);
    } catch (err) {
      setResult({ valid: false, message: "Not found" });
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Verify Certificate</h2>
      <input placeholder="Certificate No" value={certNo} onChange={e => setCertNo(e.target.value)} />
      <button onClick={verify}>Verify</button>

      {result && (
        <div style={{ marginTop: 12 }}>
          {result.valid ? (
            <div>
              <p><b>Valid</b></p>
              <p>Student: {result.student}</p>
              <p>Course: {result.course}</p>
              <p>Enrollment Date: {result.enrollment_date}</p>
            </div>
          ) : (
            <div><p style={{ color: "red" }}>Invalid certificate</p></div>
          )}
        </div>
      )}
    </div>
  );
}
