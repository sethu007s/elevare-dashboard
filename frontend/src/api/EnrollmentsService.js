// src/api/EnrollmentsService.js
import axios from "./axiosClient.js";

const EnrollmentsService = {
  getAllEnrollments: async () => {
    try {
      const res = await axios.get("/enrollments");
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  getEnrollmentById: async (id) => {
    try {
      const res = await axios.get(`/enrollments/${id}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  createEnrollment: async (enrollmentData) => {
    try {
      const res = await axios.post("/enrollments", enrollmentData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  updateEnrollment: async (id, enrollmentData) => {
    try {
      const res = await axios.put(`/enrollments/${id}`, enrollmentData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  deleteEnrollment: async (id) => {
    try {
      const res = await axios.delete(`/enrollments/${id}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },
};

export default EnrollmentsService;
