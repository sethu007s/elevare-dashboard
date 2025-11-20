import API from "./api";

export const generateCertificate = (enrollmentId) =>
  API.get(`/certificate/${enrollmentId}`, {
    responseType: "blob", // important to download PDF
  });
