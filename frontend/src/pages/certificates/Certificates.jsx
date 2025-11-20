// src/pages/certificates/Certificates.jsx

import { useState, useEffect } from "react";
import {
  getCertificates,
  generateCertificate,
  deleteCertificate,
} from "../../api/certificateApi";

import { getStudents } from "../../api/studentApi";
import { getCourses } from "../../api/courseApi";

import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  MenuItem,
  IconButton,
  Table,
  TableRow,
  TableHead,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";

import { Add, Download, Delete, CheckCircle } from "@mui/icons-material";

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    student_id: "",
    course_id: "",
  });

  const loadAll = async () => {
    const ceRes = await getCertificates();
    const stRes = await getStudents();
    const coRes = await getCourses();

    setCertificates(ceRes.data);
    setStudents(stRes.data);
    setCourses(coRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openDialog = () => {
    setForm({
      student_id: "",
      course_id: "",
    });
    setOpen(true);
  };

  const saveCertificate = async () => {
    await generateCertificate(form);
    setOpen(false);
    loadAll();
  };

  const removeCertificate = async (id) => {
    if (window.confirm("Delete this certificate?")) {
      await deleteCertificate(id);
      loadAll();
    }
  };

  const downloadPdf = (certificate_no) => {
    window.open(`http://127.0.0.1:5000/certificates/download/${certificate_no}`, "_blank");
  };

  const verifyCertificate = (certificate_no) => {
    window.open(`/verify/${certificate_no}`, "_blank");
  };

  return (
    <div className="p-6 dark:text-white">

      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Certificates</h1>

        <Button variant="contained" startIcon={<Add />} onClick={openDialog}>
          Create Certificate
        </Button>
      </div>

      <Paper className="dark:bg-gray-800">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-100 dark:bg-gray-700">
              <TableCell>Certificate No</TableCell>
              <TableCell>Student</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {certificates.map((c) => {
              const student = students.find((s) => s.id === c.student_id);
              const course = courses.find((co) => co.id === c.course_id);

              return (
                <TableRow key={c.id}>
                  <TableCell>{c.certificate_no}</TableCell>
                  <TableCell>{student?.name}</TableCell>
                  <TableCell>{course?.name}</TableCell>
                  <TableCell>{c.issue_date}</TableCell>

                  <TableCell align="right">
                    <IconButton onClick={() => downloadPdf(c.certificate_no)}>
                      <Download />
                    </IconButton>

                    <IconButton onClick={() => verifyCertificate(c.certificate_no)}>
                      <CheckCircle color="primary" />
                    </IconButton>

                    <IconButton onClick={() => removeCertificate(c.id)}>
                      <Delete color="error" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>

      {/* DIALOG */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Create Certificate</DialogTitle>

        <DialogContent className="flex flex-col gap-4 py-4">

          <TextField
            select
            label="Student"
            value={form.student_id}
            onChange={(e) =>
              setForm({ ...form, student_id: e.target.value })
            }
          >
            {students.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Course"
            value={form.course_id}
            onChange={(e) =>
              setForm({ ...form, course_id: e.target.value })
            }
          >
            {courses.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>

          <Button variant="contained" onClick={saveCertificate}>
            Generate Certificate
          </Button>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Certificates;
