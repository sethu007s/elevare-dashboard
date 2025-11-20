import axiosClient from "./axiosClient";

// ---------------------------------------------------
// COURSES API SERVICE
// ---------------------------------------------------

// GET all courses
export const getAllCourses = async () => {
  const res = await axiosClient.get("/api/courses");
  return res.data;
};

// GET single course by ID
export const getCourseById = async (courseId) => {
  const res = await axiosClient.get(`/api/courses/${courseId}`);
  return res.data;
};

// ADD a new course  (supports thumbnail upload)
export const createCourse = async (formData) => {
  const res = await axiosClient.post("/api/courses", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

// UPDATE course
export const updateCourse = async (courseId, formData) => {
  const res = await axiosClient.put(`/api/courses/${courseId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

// DELETE course
export const deleteCourse = async (courseId) => {
  const res = await axiosClient.delete(`/api/courses/${courseId}`);
  return res.data;
};

// ENABLE / DISABLE course
export const toggleCourseStatus = async (courseId, isActive) => {
  const res = await axiosClient.patch(`/api/courses/${courseId}/status`, {
    is_active: isActive,
  });
  return res.data;
};

// SEARCH courses
export const searchCourses = async (keyword) => {
  const res = await axiosClient.get(`/api/courses/search?keyword=${keyword}`);
  return res.data;
};

export default {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  toggleCourseStatus,
  searchCourses,
};
