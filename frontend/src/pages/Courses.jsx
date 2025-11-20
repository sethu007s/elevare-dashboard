// src/pages/Courses.jsx
import React, { useEffect, useState } from "react";
import API from "../services/axios";
import {
  Box, TextField, Button, Paper, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Typography
} from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import ConfirmDialog from "../components/ConfirmDialog";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", duration: "", fee: "" });
  const [editingId, setEditingId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = async () => {
    try {
      const res = await API.get("/courses");
      setCourses(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load courses");
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ title: "", description: "", duration: "", fee: "" });
    setEditingId(null);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await API.put(`/courses/${editingId}`, form);
        resetForm();
      } else {
        await API.post("/courses", form);
        resetForm();
      }
      load();
    } catch (err) {
      console.error(err);
      alert("Save failed");
    }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setForm({ title: c.title, description: c.description, duration: c.duration, fee: c.fee });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/courses/${id}`);
      load();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Courses</Typography>

      <Paper className="p-4 mb-4">
        <Typography variant="subtitle1">{editingId ? "Edit Course" : "Add Course"}</Typography>
        <Box className="flex flex-wrap gap-3 mt-3">
          <TextField label="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} />
          <TextField label="Duration" value={form.duration} onChange={e=>setForm({...form, duration:e.target.value})} />
          <TextField label="Fee" value={form.fee} onChange={e=>setForm({...form, fee:e.target.value})} />
          <TextField label="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} fullWidth />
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
              <TableCell>ID</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Fee</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courses.map(c => (
              <TableRow key={c.id}>
                <TableCell>{c.id}</TableCell>
                <TableCell>{c.title}</TableCell>
                <TableCell>{c.duration}</TableCell>
                <TableCell>{c.fee}</TableCell>
                <TableCell>{c.description}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(c)}><Edit/></IconButton>
                  <IconButton onClick={() => { setToDelete(c.id); setConfirmOpen(true); }}><Delete/></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <ConfirmDialog open={confirmOpen} title="Delete course?" onClose={() => setConfirmOpen(false)} onConfirm={() => handleDelete(toDelete)}>
        Are you sure you want to delete this course?
      </ConfirmDialog>
    </Box>
  );
}
