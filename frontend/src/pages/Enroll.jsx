import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function Enroll() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [certificateNo, setCertificateNo] = useState("");

  useEffect(() => {
    API.get("/students").then(r => setStudents(r.data)).catch(() => {});
    API.get("/courses").then(r => setCourses(r.data)).catch(() => {});
  }, []);

  const enroll = async () => {
    if (!studentId || !courseId) return alert("Select both");
    try {
      const res = await API.post("/enroll", { student_id: Number(studentId), course_id: Number(courseId) });
      setCertificateNo(res.data.certificate_number);
      alert("Enrolled! Certificate: " + res.data.certificate_number);
    } catch (err) {
      console.error(err);
      alert("Enrollment failed");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      <h2>Enroll Student</h2>

      <div style={{ marginBottom: 12 }}>
        <select value={studentId} onChange={e => setStudentId(e.target.value)}>
          <option value="">-- Select Student --</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <select value={courseId} onChange={e => setCourseId(e.target.value)}>
          <option value="">-- Select Course --</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>

        <button onClick={enroll}>Enroll</button>
      </div>

      {certificateNo && (
        <div>
          <strong>Certificate Number:</strong> {certificateNo}
          <div>
            <a href={`http://localhost:5000/certificate/${certificateNo}`} target="_blank" rel="noreferrer">Download PDF</a>
          </div>
        </div>
      )}
    </div>
  );
}
