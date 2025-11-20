// src/pages/admin/CertificateListAdmin.jsx
import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function CertificateListAdmin() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await axiosClient.get("/certificates/all");
      setItems(res.data.certificates || []);
    } catch (e) {
      console.error(e);
    }
  };

  const emailCert = async (id) => {
    try {
      await axiosClient.post(`/certificates/email/${id}`);
      alert("Email sent");
    } catch (e) {
      alert("Email failed");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">All Certificates</h2>

      <div className="grid gap-3">
        {items.map(c => (
          <div key={c.id} className="p-3 bg-white rounded shadow flex justify-between items-center">
            <div>
              <div className="font-semibold">{c.cert_number} — {c.course_title}</div>
              <div className="text-sm text-gray-600">{c.student_name} • {new Date(c.issued_at).toLocaleString()}</div>
            </div>

            <div className="flex gap-2">
              <a href={c.download_url} target="_blank" rel="noreferrer" className="px-3 py-1 bg-blue-600 text-white rounded">Download</a>
              <button onClick={() => emailCert(c.id)} className="px-3 py-1 bg-green-600 text-white rounded">Email</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
