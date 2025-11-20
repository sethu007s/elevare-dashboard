import axiosClient from "./axiosClient";

// ---------------------------------------------------
// STUDENTS API SERVICE
// ---------------------------------------------------

// GET all students
export const getAllStudents = async () => {
  const res = await axiosClient.get("/api/students");
  return res.data;
};

// GET student by ID
export const getStudentById = async (studentId) => {
  const res = await axiosClient.get(`/api/students/${studentId}`);
  return res.data;
};

// CREATE new student (Admin creates)
export const createStudent = async (payload) => {
  const res = await axiosClient.post("/api/students", payload);
  return res.data;
};

// UPDATE student
export const updateStudent = async (studentId, payload) => {
  const res = await axiosClient.put(`/api/students/${studentId}`, payload);
  return res.data;
};

// DELETE student
export const deleteStudent = async (studentId) => {
  const res = await axiosClient.delete(`/api/students/${studentId}`);
  return res.data;
};

// ENABLE / DISABLE student (block student)
export const toggleStudentStatus = async (studentId, isActive) => {
  const res = await axiosClient.patch(`/api/students/${studentId}/status`, {
    is_active: isActive,
  });
  return res.data;
};

// SEARCH students by name/email
export const searchStudents = async (keyword) => {
  const res = await axiosClient.get(`/api/students/search?keyword=${keyword}`);
  return res.data;
};

export default {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  toggleStudentStatus,
  searchStudents,
};
