import React, { useState, useEffect } from "react";
import {
  getEnrollments,
  createEnrollment,
  updateEnrollment,
  deleteEnrollment,
} from "../../services/EnrollmentService";
import { getStudents } from "../../services/StudentsService";
import { getCourses } from "../../services/CoursesService";
import {
  Button,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";

const Enrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ student_id: "", course_id: "", enrollment_date: "" });
  const [editingId, setEditingId] = useState(null);

  // Fetch enrollments, students, and courses
  const fetchEnrollments = async () => {
    const data = await getEnrollments();
    setEnrollments(data);
  };

  const fetchStudents = async () => {
    const data = await getStudents();
    setStudents(data);
  };

  const fetchCourses = async () => {
    const data = await getCourses();
    setCourses(data);
  };

  useEffect(() => {
    fetchEnrollments();
    fetchStudents();
    fetchCourses();
  }, []);

  const handleOpen = (enrollment = null) => {
    if (enrollment) {
      setForm(enrollment);
      setEditingId(enrollment.id);
    } else {
      setForm({ student_id: "", course_id: "", enrollment_date: "" });
      setEditingId(null);
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (editingId) {
      await updateEnrollment(editingId, form);
    } else {
      await createEnrollment(form);
    }
    fetchEnrollments();
    handleClose();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this enrollment?")) {
      await deleteEnrollment(id);
      fetchEnrollments();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Enrollments</h2>
        <Button variant="contained" color="primary" onClick={() => handleOpen()}>
          Add Enrollment
        </Button>
      </div>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Enrollment Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {enrollments.map((enroll) => (
              <TableRow key={enroll.id}>
                <TableCell>{enroll.student_name}</TableCell>
                <TableCell>{enroll.course_name}</TableCell>
                <TableCell>{enroll.enrollment_date}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(enroll)}>
                    <Edit />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(enroll.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editingId ? "Edit Enrollment" : "Add Enrollment"}</DialogTitle>
        <DialogContent className="flex flex-col gap-3 w-96">
          <TextField
            select
            label="Student"
            name="student_id"
            value={form.student_id}
            onChange={handleChange}
            fullWidth
          >
            {students.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.full_name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Course"
            name="course_id"
            value={form.course_id}
            onChange={handleChange}
            fullWidth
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
            name="enrollment_date"
            value={form.enrollment_date}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {editingId ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Enrollments;
