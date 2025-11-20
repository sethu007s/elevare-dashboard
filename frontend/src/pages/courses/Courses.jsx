// src/pages/courses/Courses.jsx
import React, { useEffect, useState } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import CoursesService from "../../services/CoursesService.js";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration_days: "",
  });

  const [deleteId, setDeleteId] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await CoursesService.getAll();
      setCourses(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (course = null) => {
    if (course) {
      setEditCourse(course);
      setFormData(course);
    } else {
      setEditCourse(null);
      setFormData({ name: "", description: "", price: "", duration_days: "" });
    }
    setOpenForm(true);
  };

  const handleCloseForm = () => setOpenForm(false);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitForm = async () => {
    try {
      if (editCourse) {
        await CoursesService.update(editCourse.id, formData);
      } else {
        await CoursesService.create(formData);
      }
      fetchCourses();
      handleCloseForm();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    try {
      await CoursesService.delete(deleteId);
      fetchCourses();
      setOpenDelete(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <Grid container justifyContent="space-between" alignItems="center">
        <Typography variant="h4">Courses</Typography>
        <Button variant="contained" color="primary" onClick={() => handleOpenForm()}>
          Add Course
        </Button>
      </Grid>

      <Card className="overflow-x-auto">
        <CardContent>
          {loading ? (
            <Typography>Loading...</Typography>
          ) : (
            <table className="min-w-full bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Description</th>
                  <th className="px-4 py-2 text-left">Price (₹)</th>
                  <th className="px-4 py-2 text-left">Duration (days)</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id} className="border-b border-gray-200 dark:border-gray-700">
                    <td className="px-4 py-2">{course.name}</td>
                    <td className="px-4 py-2">{course.description}</td>
                    <td className="px-4 py-2">{course.price}</td>
                    <td className="px-4 py-2">{course.duration_days}</td>
                    <td className="px-4 py-2 space-x-2">
                      <Button variant="outlined" size="small" onClick={() => handleOpenForm(course)}>
                        Edit
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => {
                          setDeleteId(course.id);
                          setOpenDelete(true);
                        }}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
                {courses.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-4">
                      No courses found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Course Dialog */}
      <Dialog open={openForm} onClose={handleCloseForm}>
        <DialogTitle>{editCourse ? "Edit Course" : "Add Course"}</DialogTitle>
        <DialogContent className="space-y-4">
          <TextField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleFormChange}
            fullWidth
          />
          <TextField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleFormChange}
            fullWidth
          />
          <TextField
            label="Price"
            name="price"
            type="number"
            value={formData.price}
            onChange={handleFormChange}
            fullWidth
          />
          <TextField
            label="Duration (days)"
            name="duration_days"
            type="number"
            value={formData.duration_days}
            onChange={handleFormChange}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm}>Cancel</Button>
          <Button onClick={handleSubmitForm} variant="contained" color="primary">
            {editCourse ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this course?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
