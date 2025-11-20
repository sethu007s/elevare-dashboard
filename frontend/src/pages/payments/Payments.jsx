import { useEffect, useState } from "react";
import axios from "axios";
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  IconButton,
  Tooltip,
  MenuItem,
} from "@mui/material";

import { Edit, Delete, Add } from "@mui/icons-material";

const API = "http://127.0.0.1:5000";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);

  const [open, setOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);

  const [form, setForm] = useState({
    student_id: "",
    course_id: "",
    amount: "",
    payment_mode: "",
  });

  // ---------------------------
  // Load Payments
  // ---------------------------
  const loadPayments = async () => {
    try {
      const res = await axios.get(`${API}/payments`);
      setPayments(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load payments");
    }
  };

  const loadStudents = async () => {
    try {
      const res = await axios.get(`${API}/students`);
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadCourses = async () => {
    try {
      const res = await axios.get(`${API}/courses`);
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPayments();
    loadStudents();
    loadCourses();
  }, []);

  // ---------------------------
  // Open Dialog
  // ---------------------------
  const openDialog = (payment = null) => {
    setEditingPayment(payment);

    if (payment) {
      setForm({
        student_id: payment.student_id,
        course_id: payment.course_id,
        amount: payment.amount,
        payment_mode: payment.payment_mode,
      });
    } else {
      setForm({
        student_id: "",
        course_id: "",
        amount: "",
        payment_mode: "",
      });
    }
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setEditingPayment(null);
  };

  // ---------------------------
  // Save Payment (Add/Update)
  // ---------------------------
  const savePayment = async () => {
    try {
      if (editingPayment) {
        await axios.put(`${API}/payments/${editingPayment.id}`, form);
      } else {
        await axios.post(`${API}/payments`, form);
      }
      closeDialog();
      loadPayments();
    } catch (err) {
      console.error(err);
      alert("Failed to save payment");
    }
  };

  // ---------------------------
  // Delete Payment
  // ---------------------------
  const deletePayment = async (id) => {
    if (!window.confirm("Delete this payment?")) return;

    try {
      await axios.delete(`${API}/payments/${id}`);
      loadPayments();
    } catch (err) {
      console.error(err);
      alert("Failed to delete payment");
    }
  };

  // ---------------------------
  // Resolve Student & Course Names
  // ---------------------------
  const getStudent = (id) => students.find((s) => s.id === id)?.name || "Unknown";

  const getCourse = (id) => courses.find((c) => c.id === id)?.name || "Unknown";

  return (
    <div className="px-6 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold dark:text-white">Payments</h1>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => openDialog()}
        >
          Add Payment
        </Button>
      </div>

      {/* ---------------- PAYMENT LIST ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {payments.map((p) => (
          <Card
            key={p.id}
            className="shadow-lg dark:bg-neutral-800 dark:text-white"
          >
            <CardContent>
              <h2 className="text-xl font-semibold">
                {getStudent(p.student_id)}
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-300">
                Course: {getCourse(p.course_id)}
              </p>

              <p className="mt-2 font-medium">Amount: ₹{p.amount}</p>

              <p className="text-sm">Mode: {p.payment_mode}</p>

              <div className="flex gap-2 mt-4">
                <Tooltip title="Edit">
                  <IconButton onClick={() => openDialog(p)}>
                    <Edit className="text-blue-600 dark:text-blue-400" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Delete">
                  <IconButton onClick={() => deletePayment(p.id)}>
                    <Delete className="text-red-600 dark:text-red-400" />
                  </IconButton>
                </Tooltip>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ---------------- ADD / EDIT PAYMENT DIALOG ---------------- */}
      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editingPayment ? "Edit Payment" : "Add Payment"}</DialogTitle>

        <DialogContent className="flex flex-col gap-5 mt-2">

          {/* Student Dropdown */}
          <TextField
            select
            label="Select Student"
            fullWidth
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
          >
            {students.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.name}
              </MenuItem>
            ))}
          </TextField>

          {/* Course Dropdown */}
          <TextField
            select
            label="Select Course"
            fullWidth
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
            label="Amount (₹)"
            fullWidth
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          <TextField
            label="Payment Mode (UPI / Cash / Card)"
            fullWidth
            value={form.payment_mode}
            onChange={(e) => setForm({ ...form, payment_mode: e.target.value })}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={savePayment}>
            {editingPayment ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
