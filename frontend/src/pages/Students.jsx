// src/pages/Students.jsx
import React, { useEffect, useState } from "react";
import API from "../services/axios";
import { Box, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Typography } from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import ConfirmDialog from "../components/ConfirmDialog";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [editingId, setEditingId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load students");
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: "", email: "", phone: "" });
    setEditingId(null);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await API.put(`/students/${editingId}`, form);
      } else {
        await API.post("/students", form);
      }
      resetForm();
      load();
    } catch (err) {
      console.error(err);
      alert("Save failed");
    }
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setForm({ name: s.name, email: s.email, phone: s.phone });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/students/${id}`);
      load();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Students</Typography>

      <Paper className="p-4 mb-4">
        <Typography variant="subtitle1">{editingId ? "Edit Student" : "Add Student"}</Typography>
        <Box className="flex flex-wrap gap-3 mt-3">
          <TextField label="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
          <TextField label="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
          <TextField label="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
        </Box>
        <Box className="mt-3">
          <Button variant="contained" onClick={handleSave}>{ editingId ? "Update" : "Create" }</Button>
          {editingId && <Button className="ml-2" onClick={resetForm}>Cancel</Button>}
        </Box>
      </Paper>

      <Paper>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Phone</TableCell><TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.map(s => (
              <TableRow key={s.id}>
                <TableCell>{s.id}</TableCell>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.email}</TableCell>
                <TableCell>{s.phone}</TableCell>
                <TableCell>
                  <IconButton onClick={()=>handleEdit(s)}><Edit/></IconButton>
                  <IconButton onClick={()=>{ setToDelete(s.id); setConfirmOpen(true); }}><Delete/></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <ConfirmDialog open={confirmOpen} title="Delete student?" onClose={() => setConfirmOpen(false)} onConfirm={() => handleDelete(toDelete)}>
        Are you sure you want to delete this student?
      </ConfirmDialog>
    </Box>
  );
}
