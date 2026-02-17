import db from "../db.js";

/* =========================================
   🔍 Find Student By Email
========================================= */
export const findStudentByEmail = async (email) => {
  const [rows] = await db.query(
    "SELECT * FROM students WHERE email = ?",
    [email]
  );
  return rows;
};

/* =========================================
   ➕ Register Student
========================================= */
export const registerStudent = async (student) => {
  const {
    full_name,
    email,
    phone_number,
    branch,
    college,
    domain_id,
    password_hash,
  } = student;

  const [result] = await db.query(
    `INSERT INTO students
     (full_name, email, phone_number, branch, college, domain_id, password_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      full_name,
      email,
      phone_number,
      branch,
      college,
      domain_id,
      password_hash,
    ]
  );

  return result.insertId;
};
export const getStudentById = async (student_id) => {
  const [rows] = await db.query(
    "SELECT student_id, full_name, email, domain_id FROM students WHERE student_id = ?",
    [student_id]
  );
  return rows[0];
};

/* =========================================
   📘 Get Exams By Domain
========================================= */
// export const getExamsByDomain = async (domain_id) => {
//   const [rows] = await db.query(
//     `SELECT exam_id FROM domain_exams WHERE domain_id = ?`,
//     [domain_id]
//   );
//   return rows;
// };
export const getExamsByDomain = async (domain_id) => {
  const [rows] = await db.query(
    `SELECT e.exam_id, e.title, e.duration, e.status
     FROM domain_exams de
     JOIN exams e ON de.exam_id = e.exam_id
     WHERE de.domain_id = ?`,
    [domain_id]
  );
  return rows;
};

/* =========================================
   📌 Assign Exam To Student
========================================= */
export const assignExamToStudent = async (student_id, exam_id) => {
  await db.query(
    "INSERT INTO exam_assignments (student_id, exam_id) VALUES (?, ?)",
    [student_id, exam_id]
  );
};

/* =========================================
   📊 Get Student Exams
========================================= */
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

/* =========================================
   🔁 Update Refresh Token (Login / Logout)
========================================= */
export const updateStudentRefreshToken = async (
  student_id,
  refreshToken
) => {
  if (refreshToken === null) {
    // Logout
    return await db.query(
      "UPDATE students SET refresh_token=NULL, status='inactive' WHERE student_id=?",
      [student_id]
    );
  } else {
    // Login
    return await db.query(
      "UPDATE students SET refresh_token=?, last_login=NOW(), status='active' WHERE student_id=?",
      [refreshToken, student_id]
    );
  }
};

/* =========================================
   🔎 Find By Refresh Token
========================================= */
export const findStudentByRefreshToken = async (refreshToken) => {
  const [rows] = await db.query(
    "SELECT * FROM students WHERE refresh_token = ?",
    [refreshToken]
  );
  return rows;
};
