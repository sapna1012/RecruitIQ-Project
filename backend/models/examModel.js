// models/examModel.js
// import db from "../db.js";

// export const createExam = (title, description, duration, total_marks, callback) => {
//   const sql = "INSERT INTO exams (title, description, duration, total_marks) VALUES (?, ?, ?, ?)";
//   db.query(sql, [title, description, duration, total_marks], callback);
// };

// export const getExams = (callback) => {
//   db.query("SELECT * FROM exams", callback);
// };

// models/examModel.js
import db from "../db.js";

// create exam
export const createExam = async (
  title,
  description,
  duration,
  total_marks,
  start_time,
  end_time,
  status
) => {
  const sql = `
    INSERT INTO exams 
    (title, description, duration, total_marks, start_time, end_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    title,
    description,
    duration,
    total_marks,
    start_time,
    end_time,
    status
  ]);

  return result.insertId;
};

// create new domain
export const createDomain = async (domain_name) => {
  const sql = "INSERT INTO domains (domain_name) VALUES (?)";
  const [result] = await db.query(sql, [domain_name]);
  return result.insertId;
};

// map exam to domain
export const mapExamToDomain = async (domain_id, exam_id) => {
  const sql = "INSERT INTO domain_exams (domain_id, exam_id) VALUES (?, ?)";
  await db.query(sql, [domain_id, exam_id]);
};

// get all exams
export const getExams = async () => {
  const [rows] = await db.query("SELECT * FROM exams");
  return rows;
};