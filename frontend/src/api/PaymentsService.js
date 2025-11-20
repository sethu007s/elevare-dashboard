// src/api/PaymentsService.js
import axios from "./axiosClient.js";

const PaymentsService = {
  createPaymentOrder: async (orderData) => {
    try {
      const res = await axios.post("/payments/create-order", orderData);
      return res.data; // returns Razorpay order info
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const res = await axios.post("/payments/verify", paymentData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  getAllPayments: async () => {
    try {
      const res = await axios.get("/payments");
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },
};

export default PaymentsService;
