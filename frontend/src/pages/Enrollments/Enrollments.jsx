// src/pages/enrollments/Enrollments.jsx

import { useState, useEffect } from "react";

import {
  getEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
} from "../../api/enrollmentApi";

import { getStudents } from "../../api/studentApi";
import { getCourses } from "../../api/courseApi";

import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  IconButton,
  MenuItem,
  Table,
  TableRow,
  TableHead,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";

import { Add, Edit, Delete } from "@mui/icons-material";

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    student_id: "",
    course_id: "",
    enrollment_date: "",
  });

  // Load all data
  const loadAll = async () => {
    const enRes = await getEnrollments();
    const stRes = await getStudents();
    const coRes = await getCourses();

    setEnrollments(enRes.data);
    setStudents(stRes.data);
    setCourses(coRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openDialog = (item = null) => {
    setOpen(true);

    if (item) {
      setEditId(item.id);
      setForm({
        student_id: item.student_id,
        course_id: item.course_id,
        enrollment_date: item.enrollment_date,
      });
    } else {
      setEditId(null);
      setForm({
        student_id: "",
        course_id: "",
        enrollment_date: "",
      });
    }
  };

  const saveEnrollment = async () => {
    if (editId) {
      await updateEnrollment(editId, form);
    } else {
      await createEnrollment(form);
    }

    setOpen(false);
    loadAll();
  };

  const removeEnrollment = async (id) => {
    if (window.confirm("Delete this enrollment?")) {
      await deleteEnrollment(id);
      loadAll();
    }
  };

  return (
    <div className="p-6 dark:text-white">

      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Enrollments</h1>

        <Button variant="contained" startIcon={<Add />} onClick={() => openDialog()}>
          Add Enrollment
        </Button>
      </div>

      <Paper className="dark:bg-gray-800">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-100 dark:bg-gray-700">
              <TableCell>Student</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {enrollments.map((e) => {
              const student = students.find((s) => s.id === e.student_id);
              const course = courses.find((c) => c.id === e.course_id);

              return (
                <TableRow key={e.id}>
                  <TableCell>{student?.name}</TableCell>
                  <TableCell>{course?.name}</TableCell>
                  <TableCell>{e.enrollment_date}</TableCell>

                  <TableCell align="right">
                    <IconButton onClick={() => openDialog(e)}>
                      <Edit />
                    </IconButton>

                    <IconButton onClick={() => removeEnrollment(e.id)}>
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
        <DialogTitle>
          {editId ? "Edit Enrollment" : "Add Enrollment"}
        </DialogTitle>

        <DialogContent className="flex flex-col gap-4 py-4">

          <TextField
            select
            label="Student"
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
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
            onChange={(e) => setForm({ ...form, course_id: e.target.value })}
          >
            {courses.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Enrollment Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={form.enrollment_date}
            onChange={(e) =>
              setForm({ ...form, enrollment_date: e.target.value })
            }
          />

          <Button variant="contained" onClick={saveEnrollment}>
            {editId ? "Update" : "Create"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Enrollments;
