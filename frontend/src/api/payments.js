import axiosClient from "./axiosClient";

// ---------------------------------------------------
// PAYMENTS API SERVICE (RAZORPAY)
// ---------------------------------------------------

// STEP 1 - Create Razorpay Order (Backend creates + returns order_id)
export const createOrder = async (amount, currency = "INR") => {
  const res = await axiosClient.post("/api/payments/create-order", {
    amount,
    currency,
  });

  return res.data; // { order_id, amount, currency }
};

// STEP 2 - Verify payment AFTER Razorpay returns success
export const verifyPayment = async (paymentData) => {
  // paymentData = { razorpay_payment_id, razorpay_order_id, razorpay_signature }
  const res = await axiosClient.post("/api/payments/verify", paymentData);
  return res.data;
};

// GET all payments (Admin)
export const getAllPayments = async () => {
  const res = await axiosClient.get("/api/payments");
  return res.data;
};

// GET single payment
export const getPaymentById = async (paymentId) => {
  const res = await axiosClient.get(`/api/payments/${paymentId}`);
  return res.data;
};

// List payments for a single student
export const getMyPayments = async () => {
  const res = await axiosClient.get("/api/payments/me");
  return res.data;
};

// List payments for a student's enrollments
export const getPaymentsByEnrollment = async (enrollId) => {
  const res = await axiosClient.get(`/api/payments/enrollment/${enrollId}`);
  return res.data;
};

// SEARCH payments
export const searchPayments = async (keyword) => {
  const res = await axiosClient.get(`/api/payments/search?keyword=${keyword}`);
  return res.data;
};

export default {
  createOrder,
  verifyPayment,
  getAllPayments,
  getPaymentById,
  getMyPayments,
  getPaymentsByEnrollment,
  searchPayments,
};
