// src/pages/Enrollments.jsx
import React, { useEffect, useState } from "react";
import API from "../services/axios";
import { Box, Select, MenuItem, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, Typography } from "@mui/material";

export default function Enrollments() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");

  const load = async () => {
    try {
      const [sRes, cRes, eRes] = await Promise.all([
        API.get("/students"),
        API.get("/courses"),
        API.get("/enrollments")
      ]);
      setStudents(sRes.data);
      setCourses(cRes.data);
      setEnrollments(eRes.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load data");
    }
  };

  useEffect(()=>{ load(); }, []);

  const handleEnroll = async () => {
    try {
      const res = await API.post("/enroll", { student_id: Number(studentId), course_id: Number(courseId) });
      alert("Enrolled. Certificate: " + res.data.certificate_number);
      load();
    } catch (err) {
      console.error(err);
      alert("Enroll failed");
    }
  };

  return (
    <Box>
      <Typography variant="h5">Enrollments</Typography>

      <Paper className="p-4 mb-4">
        <Box className="flex gap-3">
          <Select value={studentId} onChange={e=>setStudentId(e.target.value)} displayEmpty>
            <MenuItem value="">Select Student</MenuItem>
            {students.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
          </Select>

          <Select value={courseId} onChange={e=>setCourseId(e.target.value)} displayEmpty>
            <MenuItem value="">Select Course</MenuItem>
            {courses.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </Select>

          <Button variant="contained" onClick={handleEnroll}>Enroll</Button>
        </Box>
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow><TableCell>ID</TableCell><TableCell>Student</TableCell><TableCell>Course</TableCell><TableCell>Enrolled On</TableCell><TableCell>Certificate No</TableCell></TableRow>
          </TableHead>
          <TableBody>
            {enrollments.map(e => (
              <TableRow key={e.id}>
                <TableCell>{e.id}</TableCell>
                <TableCell>{e.student}</TableCell>
                <TableCell>{e.course}</TableCell>
                <TableCell>{e.enrollment_date}</TableCell>
                <TableCell>{e.certificate_number}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
}
