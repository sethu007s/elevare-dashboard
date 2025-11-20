import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardHeader,
  CardContent,
  Button,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";

const API = "http://127.0.0.1:5000";

export default function RoleManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/users`);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateRole = async (id, newRole) => {
    try {
      await axios.put(`${API}/users/update/${id}`, { role: newRole });
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to update role");
    }
  };

  const toggleBlock = async (id, currentStatus) => {
    try {
      await axios.put(`${API}/users/update/${id}`, {
        is_blocked: !currentStatus,
      });
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to update block status");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`${API}/users/delete/${id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to delete user");
    }
  };

  return (
    <div className="px-6 py-6">
      <h1 className="text-3xl font-bold mb-6 dark:text-white">
        Role Management
      </h1>

      <Card className="shadow-xl dark:bg-neutral-800 dark:text-white">
        <CardHeader title="Manage User Roles" />

        <CardContent>
          {/* Search Bar */}
          <div className="mb-4">
            <TextField
              label="Search Users"
              fullWidth
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Users Table */}
          <Table>
            <TableHead>
              <TableRow className="bg-gray-100 dark:bg-neutral-700">
                <TableCell className="font-bold dark:text-white">Name</TableCell>
                <TableCell className="font-bold dark:text-white">Email</TableCell>
                <TableCell className="font-bold dark:text-white">Role</TableCell>
                <TableCell className="font-bold dark:text-white">Status</TableCell>
                <TableCell className="font-bold dark:text-white text-center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {users
                .filter(
                  (u) =>
                    u.name.toLowerCase().includes(search.toLowerCase()) ||
                    u.email.toLowerCase().includes(search.toLowerCase())
                )
                .map((user) => (
                  <TableRow
                    key={user.id}
                    className="dark:bg-neutral-900 dark:text-white"
                  >
                    <TableCell>{user.name}</TableCell>

                    <TableCell>{user.email}</TableCell>

                    <TableCell>
                      <FormControl fullWidth>
                        <Select
                          value={user.role}
                          onChange={(e) => updateRole(user.id, e.target.value)}
                          size="small"
                          className="dark:bg-neutral-700 dark:text-white"
                        >
                          <MenuItem value="admin">Admin</MenuItem>
                          <MenuItem value="staff">Staff</MenuItem>
                          <MenuItem value="trainer">Trainer</MenuItem>
                          <MenuItem value="student">Student</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>

                    <TableCell>
                      {user.is_blocked ? (
                        <span className="text-red-500 font-semibold">
                          Blocked
                        </span>
                      ) : (
                        <span className="text-green-600 font-semibold">
                          Active
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="flex gap-2 justify-center py-4">
                      <Button
                        variant="outlined"
                        color={user.is_blocked ? "success" : "warning"}
                        onClick={() => toggleBlock(user.id, user.is_blocked)}
                      >
                        {user.is_blocked ? "Unblock" : "Block"}
                      </Button>

                      <Button
                        variant="contained"
                        color="error"
                        onClick={() => deleteUser(user.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
