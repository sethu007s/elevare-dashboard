import React, { useEffect } from "react";
import api from "../../services/api"; // authenticated axios instance

const RazorpayCheckout = ({ courseId, amount, studentId, onSuccess }) => {
  
  // Load Razorpay script dynamically
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const startPayment = async () => {
    const res = await loadRazorpay();

    if (!res) {
      alert("Failed to load Razorpay SDK. Check your internet.");
      return;
    }

    // Create order from backend
    const orderRes = await api.post("/payments/create-order", {
      amount: amount,
      course_id: courseId,
      student_id: studentId
    });

    const { order_id, key_id, amount: orderAmount } = orderRes.data;

    const options = {
      key: key_id,
      currency: "INR",
      amount: orderAmount,
      order_id: order_id,
      name: "Elevare Academy",
      description: "Course Enrollment",
      
      handler: async function (response) {
        const verifyRes = await api.post("/payments/verify", {
          ...response,
          course_id: courseId,
          student_id: studentId,
          amount: orderAmount
        });

        if (verifyRes.data.status === "success") {
          alert("Payment Successful!");
          onSuccess && onSuccess();
        } else {
          alert("Payment verification failed.");
        }
      },

      theme: { color: "#1A73E8" },
      prefill: {
        name: "Student",
        email: "student@example.com",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  return (
    <button
      onClick={startPayment}
      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
    >
      Pay ₹{amount}
    </button>
  );
};

export default RazorpayCheckout;
