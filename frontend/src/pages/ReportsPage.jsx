import React from "react";

const ReportsPage = () => {
  return (
    <>
      <h2>Reports</h2>

      <div className="page-card">
        <h3>Generate Reports</h3>

        <button className="btn-primary">Download Monthly CSV</button>
        <button className="btn-primary" style={{ marginLeft: "1rem" }}>
          Download Revenue Report
        </button>
      </div>
    </>
  );
};

export default ReportsPage;
