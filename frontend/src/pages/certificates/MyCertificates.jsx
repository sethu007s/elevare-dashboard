import React, { useEffect, useState } from "react";
import { getMyCertificates } from "../../api/CertificateService";
import { Link } from "react-router-dom";

export default function MyCertificates() {
  const [certs, setCerts] = useState([]);

  useEffect(() => {
    async function fetchCerts() {
      const res = await getMyCertificates();
      setCerts(res.data);
    }
    fetchCerts();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">My Certificates</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certs.map(cert => (
          <div key={cert.id} className="p-4 border rounded shadow">
            <p><strong>Course:</strong> {cert.course_name}</p>
            <p><strong>Issued:</strong> {cert.issue_date}</p>
            <Link to={`/certificate/view/${cert.id}`} className="text-blue-600 mt-2 inline-block">
              View Certificate
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
