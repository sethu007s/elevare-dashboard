import mysql from "mysql2";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "your_mysql_password",
  database: "elevare_academy"
});

export default db;
