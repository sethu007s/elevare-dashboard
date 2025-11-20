import axios from "./axios";

// Fetch all courses
export const getCourses = async () => {
  try {
    const response = await axios.get("/courses");
    return response.data;
  } catch (error) {
    console.error("Error fetching courses:", error);
    throw error;
  }
};

// Fetch single course by ID
export const getCourse = async (id) => {
  try {
    const response = await axios.get(`/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching course:", error);
    throw error;
  }
};

// Create new course
export const createCourse = async (data) => {
  try {
    const response = await axios.post("/courses", data);
    return response.data;
  } catch (error) {
    console.error("Error creating course:", error);
    throw error;
  }
};

// Update existing course
export const updateCourse = async (id, data) => {
  try {
    const response = await axios.put(`/courses/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating course:", error);
    throw error;
  }
};

// Delete course
export const deleteCourse = async (id) => {
  try {
    const response = await axios.delete(`/courses/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting course:", error);
    throw error;
  }
};
