import db from "../db.js";

// Register student
// export const registerStudent = async (student) => {
//   const { name, email,phone,branch,college, password, domain_id } = student;

//   const [result] = await db.query(
//     "INSERT INTO students (name, email,phone,branch,college, password, domain_id) VALUES (?, ?, ?, ?)",
//     [name, email, password, domain_id]
//   );

//   return result.insertId;
// };


export const registerStudent = async (student) => {
  const { name, email, phone, branch, college,  domain_id,password } = student;

  const [result] = await db.query(
    `INSERT INTO students 
     (name, email, phone, branch, college, domain_id,password)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, phone, branch, college, domain_id, password]
  );

  return result.insertId;
};
// Get exams by domain
export const getExamsByDomain = async (domain_id) => {
  const [rows] = await db.query(
    `SELECT exam_id FROM domain_exams WHERE domain_id = ?`,
    [domain_id]
  );
  return rows;
};

// Assign exam to student
export const assignExamToStudent = async (student_id, exam_id) => {
  await db.query(
    "INSERT INTO exam_assignments (student_id, exam_id) VALUES (?, ?)",
    [student_id, exam_id]
  );
};

// Get assigned exams for student
export const getStudentExams = async (student_id) => {
  const [rows] = await db.query(
    `SELECT e.exam_id, e.title, e.duration, ea.status
     FROM exam_assignments ea
     JOIN exams e ON ea.exam_id = e.exam_id
     WHERE ea.student_id = ?`,
    [student_id]
  );
  return rows;
};

// import db from "../db.js";
// import bcrypt from "bcryptjs";

// // ✅ Register student
// export const registerStudent = async (student) => {
//   const { name, email, phone, branch, college, domain_id, password } = student;

//   const hashedPassword = await bcrypt.hash(password, 10);

//   const [result] = await db.query(
//     `INSERT INTO students 
//      (name, email, phone, branch, college, domain_id, password)
//      VALUES (?, ?, ?, ?, ?, ?, ?)`,
//     [name, email, phone, branch, college, domain_id, hashedPassword]
//   );

//   return result.insertId;
// };

// // ✅ Get exams by domain (IMPORTANT FIX)
// export const getExamsByDomain = async (domain_id) => {
//   const [rows] = await db.query(
//     `SELECT e.exam_id
//      FROM domain_exams de
//      JOIN exams e ON de.exam_id = e.exam_id
//      WHERE de.domain_id = ?`,
//     [domain_id]
//   );
//   return rows;
// };

// // ✅ Assign exam safely (no duplicate crash)
// export const assignExamToStudent = async (student_id, exam_id) => {
//   await db.query(
//     `INSERT IGNORE INTO exam_assignments (student_id, exam_id)
//      VALUES (?, ?)`,
//     [student_id, exam_id]
//   );
// };

// ✅ Get assigned exams (FIXED)
// Get only exams assigned to this student
// export const getStudentExams = async (studentId) => {
//   const [rows] = await db.query(`
//     SELECT e.exam_id, e.title, e.duration, e.start_time, e.domain_id
//     FROM exams e
//     JOIN student_exams se ON e.exam_id = se.exam_id
//     JOIN students s ON s.student_id = se.student_id
//     WHERE se.student_id = ?
//   `, [studentId]);

//   return rows;
// };
