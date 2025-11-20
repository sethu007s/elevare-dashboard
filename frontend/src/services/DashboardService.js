import axios from "./axios"; // make sure your axios instance has baseURL set

// Fetch total counts: Courses, Students, Enrollments, Payments
export const getDashboardStats = async () => {
  try {
    const response = await axios.get("/dashboard/stats");
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
};

// Fetch enrollments chart data (last 7 days)
export const getEnrollmentsChart = async () => {
  try {
    const response = await axios.get("/dashboard/enrollments-chart");
    return response.data;
  } catch (error) {
    console.error("Error fetching enrollments chart:", error);
    throw error;
  }
};

// Fetch payments chart data (last 7 days)
export const getPaymentsChart = async () => {
  try {
    const response = await axios.get("/dashboard/payments-chart");
    return response.data;
  } catch (error) {
    console.error("Error fetching payments chart:", error);
    throw error;
  }
};
