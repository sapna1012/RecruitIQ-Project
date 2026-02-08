// db.js
import mysql from "mysql2";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root123",   // your MySQL password
  database: "exam_system",
  port: 3306         // change if your MySQL uses 3306
});

db.connect(err => {
  if (err) console.log("DB Connection Error:", err);
  else console.log("MySQL Connected ✅");
});

export default db;