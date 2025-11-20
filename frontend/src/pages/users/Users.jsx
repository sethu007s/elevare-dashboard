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
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";

const API = "http://127.0.0.1:5000";

export default function Users() {
  const [users, setUsers] = useState([]);

  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [form, setForm] = useState({
    username: "",
    role: "",
    email: "",
    password: "",
  });

  // ---------------------------
  // Fetch All Users
  // ---------------------------
  const loadUsers = async () => {
    try {
      const res = await axios.get(`${API}/users`);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load users");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ---------------------------
  // Open Dialog for Add/Edit
  // ---------------------------
  const openDialog = (user = null) => {
    setEditingUser(user);
    if (user) {
      setForm({
        username: user.username,
        role: user.role,
        email: user.email,
        password: "",
      });
    } else {
      setForm({
        username: "",
        role: "",
        email: "",
        password: "",
      });
    }
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setEditingUser(null);
  };

  // ---------------------------
  // Add or Update User
  // ---------------------------
  const saveUser = async () => {
    try {
      if (editingUser) {
        // UPDATE
        await axios.put(`${API}/users/${editingUser.id}`, form);
      } else {
        // CREATE
        await axios.post(`${API}/users`, form);
      }

      closeDialog();
      loadUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to save user");
    }
  };

  // ---------------------------
  // Delete User
  // ---------------------------
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(`${API}/users/${id}`);
      loadUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to delete user");
    }
  };

  return (
    <div className="px-6 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold dark:text-white">Users</h1>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => openDialog()}
        >
          Add User
        </Button>
      </div>

      {/* ---------------- LIST OF USERS ---------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {users.map((u) => (
          <Card key={u.id} className="shadow-lg dark:bg-neutral-800 dark:text-white">
            <CardContent>
              <h2 className="text-xl font-semibold">{u.username}</h2>
              <p>Email: {u.email}</p>
              <p>Role: {u.role}</p>

              <div className="flex gap-2 mt-4">
                <Tooltip title="Edit">
                  <IconButton onClick={() => openDialog(u)}>
                    <Edit className="text-blue-600 dark:text-blue-400" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Delete">
                  <IconButton onClick={() => deleteUser(u.id)}>
                    <Delete className="text-red-600 dark:text-red-400" />
                  </IconButton>
                </Tooltip>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ---------------- ADD / EDIT USER DIALOG ---------------- */}
      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>{editingUser ? "Edit User" : "Add User"}</DialogTitle>

        <DialogContent className="flex flex-col gap-4 mt-2">

          <TextField
            label="Username"
            fullWidth
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />

          <TextField
            label="Email"
            type="email"
            fullWidth
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <TextField
            label="Role (admin/user)"
            fullWidth
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={saveUser}>
            {editingUser ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
