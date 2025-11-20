import axios from "./axios";

// Fetch all students
export const getStudents = async () => {
  try {
    const response = await axios.get("/students");
    return response.data;
  } catch (error) {
    console.error("Error fetching students:", error);
    throw error;
  }
};

// Fetch single student
export const getStudent = async (id) => {
  try {
    const response = await axios.get(`/students/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching student:", error);
    throw error;
  }
};

// Create new student
export const createStudent = async (data) => {
  try {
    const response = await axios.post("/students", data);
    return response.data;
  } catch (error) {
    console.error("Error creating student:", error);
    throw error;
  }
};

// Update student
export const updateStudent = async (id, data) => {
  try {
    const response = await axios.put(`/students/${id}`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating student:", error);
    throw error;
  }
};

// Delete student
export const deleteStudent = async (id) => {
  try {
    const response = await axios.delete(`/students/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting student:", error);
    throw error;
  }
};
