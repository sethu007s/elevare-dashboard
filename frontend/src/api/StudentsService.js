// src/api/StudentsService.js
import axios from "./axiosClient.js";

// Students API service
const StudentsService = {
  // Get all students (admin)
  getAllStudents: async () => {
    try {
      const res = await axios.get("/students");
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  // Get single student by ID
  getStudentById: async (id) => {
    try {
      const res = await axios.get(`/students/${id}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  // Create new student
  createStudent: async (studentData) => {
    try {
      const res = await axios.post("/students", studentData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  // Update student
  updateStudent: async (id, studentData) => {
    try {
      const res = await axios.put(`/students/${id}`, studentData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  // Delete student
  deleteStudent: async (id) => {
    try {
      const res = await axios.delete(`/students/${id}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },
};

export default StudentsService;
