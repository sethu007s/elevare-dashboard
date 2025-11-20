// src/api/CertificatesService.js
import axios from "./axiosClient.js";

const CertificatesService = {
  getAllCertificates: async () => {
    try {
      const res = await axios.get("/certificates");
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  getCertificateById: async (id) => {
    try {
      const res = await axios.get(`/certificates/${id}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  issueCertificate: async (certData) => {
    try {
      const res = await axios.post("/certificates/issue", certData);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },

  verifyCertificate: async (certNumber) => {
    try {
      const res = await axios.get(`/certificates/verify/${certNumber}`);
      return res.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  },
};

export default CertificatesService;
