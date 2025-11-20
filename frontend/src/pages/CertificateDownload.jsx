import React, { useState } from "react";

export default function CertificateDownload() {
  const [cert, setCert] = useState("");

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2>Download Certificate</h2>
      <input placeholder="Certificate Number" value={cert} onChange={e => setCert(e.target.value)} />
      <div style={{ marginTop: 12 }}>
        <a href={`http://localhost:5000/certificate/${cert}`} target="_blank" rel="noreferrer">
          <button>Download PDF</button>
        </a>
      </div>
    </div>
  );
}
