import axiosClient from "./axiosClient";

// ---------------------------------------------------
// ENROLLMENTS API SERVICE
// ---------------------------------------------------

// ADMIN: List all enrollments
export const getAllEnrollments = async () => {
  const res = await axiosClient.get("/api/enrollments");
  return res.data;
};

// STUDENT: List my enrollments
export const getMyEnrollments = async () => {
  const res = await axiosClient.get("/api/enrollments/me");
  return res.data;
};

// GET single enrollment
export const getEnrollmentById = async (enrollId) => {
  const res = await axiosClient.get(`/api/enrollments/${enrollId}`);
  return res.data;
};

// ENROLL student to course
export const createEnrollment = async (payload) => {
  // payload = { student_id, course_id, payment_id }
  const res = await axiosClient.post("/api/enrollments", payload);
  return res.data;
};

// UPDATE enrollment status (Admin)
// status = pending, paid, cancelled, completed
export const updateEnrollmentStatus = async (enrollId, status) => {
  const res = await axiosClient.patch(`/api/enrollments/${enrollId}`, {
    status,
  });
  return res.data;
};

// DELETE enrollment (Admin)
export const deleteEnrollment = async (enrollId) => {
  const res = await axiosClient.delete(`/api/enrollments/${enrollId}`);
  return res.data;
};

// SEARCH enrollments
export const searchEnrollments = async (keyword) => {
  const res = await axiosClient.get(`/api/enrollments/search?keyword=${keyword}`);
  return res.data;
};

export default {
  getAllEnrollments,
  getMyEnrollments,
  getEnrollmentById,
  createEnrollment,
  updateEnrollmentStatus,
  deleteEnrollment,
  searchEnrollments,
};
