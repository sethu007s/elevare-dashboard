import axios from "./axios"; // your configured Axios instance

const API_URL = "/api/audit/logs";

const AuditService = {
  /**
   * Fetch paginated audit logs
   * @param {Object} params { page, per_page, user, action, order_by, order }
   */
  getLogs: async (params = {}) => {
    try {
      const response = await axios.get(API_URL, { params });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
      throw error;
    }
  },

  /**
   * Fetch all logs (ignoring pagination) for export
   * @param {Object} params { user, action, order_by, order }
   */
  getAllLogs: async (params = {}) => {
    try {
      const response = await axios.get(API_URL, {
        params: { ...params, all: true },
      });
      return response.data.logs;
    } catch (error) {
      console.error("Failed to fetch all audit logs:", error);
      throw error;
    }
  },

  /**
   * Create a new audit log
   * @param {Object} log { action, user_name, ip_address }
   */
  createLog: async (log) => {
    try {
      const response = await axios.post("/api/audit/log", log);
      return response.data;
    } catch (error) {
      console.error("Failed to create audit log:", error);
      throw error;
    }
  },
};

export default AuditService;
