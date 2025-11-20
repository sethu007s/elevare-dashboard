// src/pages/Certificates.jsx
import React, { useEffect, useState } from "react";
import API from "../services/axios";
import { Box, Button, Paper, Select, MenuItem, Typography } from "@mui/material";

export default function Certificates() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [issuedCert, setIssuedCert] = useState(null);

  useEffect(()=> {
    API.get("/students").then(r=>setStudents(r.data));
    API.get("/courses").then(r=>setCourses(r.data));
  }, []);

  const issue = async () => {
    try {
      const res = await API.post("/certificate/issue", { student_id: Number(studentId), course_id: Number(courseId) });
      setIssuedCert(res.data.certificate_no);
      alert("Issued: " + res.data.certificate_no);
    } catch (err) {
      console.error(err);
      alert("Issue failed");
    }
  };

  return (
    <Box>
      <Typography variant="h5">Certificates</Typography>

      <Paper className="p-4 mb-4">
        <div className="flex gap-3">
          <Select value={studentId} onChange={e=>setStudentId(e.target.value)} displayEmpty>
            <MenuItem value="">Select Student</MenuItem>
            {students.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </Select>

          <Select value={courseId} onChange={e=>setCourseId(e.target.value)} displayEmpty>
            <MenuItem value="">Select Course</MenuItem>
            {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </Select>

          <Button variant="contained" onClick={issue}>Issue Certificate</Button>
        </div>
      </Paper>

      {issuedCert && (
        <Paper className="p-4">
          <Typography>Certificate issued: {issuedCert}</Typography>
          <Button href={`/certificate/${issuedCert}`} target="_blank" rel="noreferrer">Download PDF</Button>
          <Button href={`/verify/${issuedCert}`} target="_blank" rel="noreferrer" className="ml-2">Verify</Button>
        </Paper>
      )}
    </Box>
  );
}
