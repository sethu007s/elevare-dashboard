// src/pages/certificates/MyCertificates.jsx
import React, { useEffect, useState } from "react";
import { getMyCertificates } from "../../api/CertificatesService";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader";

export default function MyCertificates() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchCerts() {
      try {
        const res = await getMyCertificates();
        setCerts(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCerts();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">My Certificates</h2>
      <ul className="list-disc pl-5">
        {certs.map((c) => (
          <li key={c.id}>
            {c.course_title} -{" "}
            <span
              className="text-blue-600 cursor-pointer"
              onClick={() => navigate(`/certificate/view/${c.id}`)}
            >
              View
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
