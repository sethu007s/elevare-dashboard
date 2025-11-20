import mysql from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "elevare_academy",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default {
  execute: (sql, params) => pool.execute(sql, params)
};
