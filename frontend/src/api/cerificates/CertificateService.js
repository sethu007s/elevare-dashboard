import axiosClient from "./axiosClient";

export const createCertificate = (data) => axiosClient.post("/certificates/issue", data);
export const getAllCertificates = () => axiosClient.get("/certificates/admin");
export const getMyCertificates = () => axiosClient.get("/certificates/me");
export const verifyCertificate = (certNumber) => axiosClient.get(`/certificates/verify/${certNumber}`);
export const getCertificatePDF = (id, config = {}) => axiosClient.get(`/certificates/download/${id}`, config);
