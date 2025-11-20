// src/pages/admin/AdminIssueCertificate.jsx
import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

export default function AdminIssueCertificate() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [sRes, cRes] = await Promise.all([
          axiosClient.get("/students"),
          axiosClient.get("/courses")
        ]);
        setStudents(sRes.data || []);
        setCourses(cRes.data || []);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const issue = async () => {
    if (!studentId || !courseId) {
      alert("Select student and course");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosClient.post("/certificates/issue", {
        student_id: studentId,
        course_id: courseId
      });
      setResult(res.data);
      alert("Certificate issued");
    } catch (err) {
      console.error(err);
      alert("Failed to issue");
    } finally {
      setLoading(false);
    }
  };

  const emailCert = async (certId) => {
    try {
      await axiosClient.post(`/certificates/email/${certId}`);
      alert("Email sent");
    } catch (err) {
      console.error(err);
      alert("Email failed");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">Issue Certificate</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
          <option value="">Select Student</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.full_name || s.email}</option>)}
        </select>

        <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">Select Course</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      <div className="mt-4">
        <button onClick={issue} className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? "Issuing..." : "Issue Certificate"}
        </button>
      </div>

      {result && (
        <div className="mt-6 p-4 bg-gray-50 rounded">
          <p>Certificate Number: <b>{result.cert_number}</b></p>
          <p>
            <a href={result.download_url} target="_blank" rel="noreferrer" className="text-blue-600">
              Download
            </a>
          </p>
          <p>
            <a href={result.verify_url} target="_blank" rel="noreferrer" className="text-green-600">
              Verify Link
            </a>
          </p>

          <div className="mt-3">
            <button onClick={() => emailCert(result.certificate_id)} className="bg-green-600 text-white px-3 py-1 rounded">
              Email Certificate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
