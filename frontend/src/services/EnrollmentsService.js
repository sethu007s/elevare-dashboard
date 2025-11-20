import axios from "./axios";

// Fetch all enrollments
export const getEnrollments = async () => {
  try {
    const response = await axios.get("/enrollments");
    return response.data;
  } catch (error) {
    console.error("Error fetching enrollments:", error);
    throw error;
  }
};

// Create enrollment
export const createEnrollment = async (data) => {
  try {
    const response = await axios.post("/enrollments", data);
    return response.data;
  } catch (error) {
    console.error("Error creating enrollment:", error);
    throw error;
  }
};

// Delete enrollment
export const deleteEnrollment = async (id) => {
  try {
    const response = await axios.delete(`/enrollments/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting enrollment:", error);
    throw error;
  }
};
