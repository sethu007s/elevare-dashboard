import axiosClient from "./axiosClient";

// ---------------------------
// Admin: Issue Certificate
// ---------------------------
export const createCertificate = (data) => axiosClient.post("/certificates/issue", data);

// ---------------------------
// Admin: List All Certificates
// ---------------------------
export const getAllCertificates = () => axiosClient.get("/certificates/admin");

// ---------------------------
// Student: My Certificates
// ---------------------------
export const getMyCertificates = () => axiosClient.get("/certificates/me");

// ---------------------------
// Public: Verify Certificate
// ---------------------------
export const verifyCertificate = (certNumber) =>
  axiosClient.get(`/certificates/verify/${certNumber}`);

// ---------------------------
// Download/View Certificate PDF
// ---------------------------
export const getCertificatePDF = (id, config = { responseType: "blob" }) =>
  axiosClient.get(`/certificates/download/${id}`, config);
