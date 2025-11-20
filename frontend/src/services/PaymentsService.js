import axios from "./axios";

// Fetch all payments
export const getPayments = async () => {
  try {
    const response = await axios.get("/payments");
    return response.data;
  } catch (error) {
    console.error("Error fetching payments:", error);
    throw error;
  }
};

// Create payment (Razorpay integration handled on backend)
export const createPayment = async (data) => {
  try {
    const response = await axios.post("/payments", data);
    return response.data;
  } catch (error) {
    console.error("Error creating payment:", error);
    throw error;
  }
};
