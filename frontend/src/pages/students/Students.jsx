// src/pages/students/Students.jsx

import { useEffect, useState } from "react";
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../../api/studentApi";

import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  IconButton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";

import { Add, Edit, Delete } from "@mui/icons-material";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const loadStudents = async () => {
    const res = await getStudents();
    setStudents(res.data);
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleOpen = (student = null) => {
    setOpen(true);

    if (student) {
      setEditId(student.id);
      setForm({
        name: student.name,
        email: student.email,
        phone: student.phone,
      });
    } else {
      setEditId(null);
      setForm({
        name: "",
        email: "",
        phone: "",
      });
    }
  };

  const handleSave = async () => {
    if (editId) {
      await updateStudent(editId, form);
    } else {
      await createStudent(form);
    }

    setOpen(false);
    loadStudents();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this student?")) {
      await deleteStudent(id);
      loadStudents();
    }
  };

  return (
    <div className="p-6 dark:text-white">

      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-semibold">Students</h1>

        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Add Student
        </Button>
      </div>

      <Paper className="dark:bg-gray-800">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-100 dark:bg-gray-700">
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {students.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.email}</TableCell>
                <TableCell>{s.phone}</TableCell>

                <TableCell align="right">
                  <IconButton onClick={() => handleOpen(s)}>
                    <Edit />
                  </IconButton>

                  <IconButton onClick={() => handleDelete(s.id)}>
                    <Delete color="error" />
                  </IconButton>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>

        </Table>
      </Paper>

      {/* ADD / EDIT STUDENT DIALOG */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>{editId ? "Edit Student" : "Add Student"}</DialogTitle>

        <DialogContent className="flex flex-col gap-4 py-4">

          <TextField
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <TextField
            label="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <TextField
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <Button variant="contained" onClick={handleSave}>
            {editId ? "Update" : "Create"}
          </Button>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default Students;
