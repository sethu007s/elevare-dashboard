import React from "react";
import RazorpayCheckout from "../../components/payments/RazorpayCheckout";

const EnrollPay = ({ course }) => {
  const studentId = localStorage.getItem("student_id");

  return (
    <div>
      <h2>Pay for: {course.title}</h2>

      <RazorpayCheckout
        courseId={course.id}
        amount={course.price}
        studentId={studentId}
        onSuccess={() => {
          alert("Enrollment Completed!");
        }}
      />
    </div>
  );
};

export default EnrollPay;
