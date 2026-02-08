// models/examModel.js
import db from "../db.js";

export const createExam = (title, description, duration, total_marks, callback) => {
  const sql = "INSERT INTO exams (title, description, duration, total_marks) VALUES (?, ?, ?, ?)";
  db.query(sql, [title, description, duration, total_marks], callback);
};

export const getExams = (callback) => {
  db.query("SELECT * FROM exams", callback);
};