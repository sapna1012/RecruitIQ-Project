// // models/examModel.js
// import db from "../db.js";

// // create exam
// export const createExam = async (
//   title,
//   description,
//   duration,
//   total_marks,
//   start_time,
//   end_time,
// ) => {
//   const sql = `
//     INSERT INTO exams
//     (title, description, duration, total_marks, start_time, end_time)
//     VALUES (?, ?, ?, ?, ?, ?)
//   `;

//   const [result] = await db.query(sql, [
//     title,
//     description,
//     duration,
//     total_marks,
//     start_time,
//     end_time,
//   ]);

//   return result.insertId;
// };

// // create new domain
// export const createDomain = async (domain_name) => {
//   const sql = "INSERT INTO domains (domain_name) VALUES (?)";
//   const [result] = await db.query(sql, [domain_name]);
//   return result.insertId;
// };

// // map exam to domain
// export const mapExamToDomain = async (domain_id, exam_id) => {
//   const sql = "INSERT INTO domain_exams (domain_id, exam_id) VALUES (?, ?)";
//   await db.query(sql, [domain_id, exam_id]);
// };

// // get all exams
// export const getExams = async () => {
//   const [rows] = await db.query("SELECT * FROM exams");
//   return rows;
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
  status,
  option_type,
  result_mode,
  result_display_time,
) => {
  const [result] = await db.execute(
    `INSERT INTO exams 
     (title, description, duration, total_marks, start_time, end_time, status, option_type, result_mode, result_display_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      description,
      duration,
      total_marks,
      start_time,
      end_time,
      status,
      option_type || "number",
      result_mode || "immediate",
      result_display_time || null,
    ],
  );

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

export const getExamById = async (examId) => {
  const [rows] = await db.query("SELECT * FROM exams WHERE exam_id = ?", [
    examId,
  ]);

  return rows[0];
};

export const getStudentExams = async (studentId) => {

  const [rows] = await db.query(`
    SELECT 
e.exam_id,
e.title,
e.duration,
e.start_time,
e.end_time
FROM exams e
JOIN student_exams se ON se.exam_id = e.exam_id
WHERE se.student_id = ?
  `, [studentId]);

  return rows;
};