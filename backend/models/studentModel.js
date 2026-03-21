import db from "../db.js";

/* ==============================
   Find Student By Email
================================ */
export const findStudentByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM students WHERE email = ?", [
    email,
  ]);
  return rows;
};

/* ==============================
    Register Student
================================ */
export const createStudent = async (student) => {
  const {
    full_name,
    email,
    password_hash,
    phone_number,
    branch,
    college,
    domain_id,
  } = student;

  const [result] = await db.query(
    `INSERT INTO students 
     (full_name, email, password_hash, phone_number, branch, college, domain_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [full_name, email, password_hash, phone_number, branch, college, domain_id],
  );

  return result.insertId;
};

/* ==============================
   Get Student By ID
================================ */
export const getStudentById = async (student_id) => {
  const [rows] = await db.query(
    "SELECT student_id, full_name, email, domain_id, status FROM students WHERE student_id = ?",
    [student_id],
  );
  return rows[0];
};

/* ==============================
   Update Refresh Token
================================ */
export const updateStudentRefreshToken = async (student_id, refreshToken) => {
  if (refreshToken === null) {
    // logout
    return await db.query(
      "UPDATE students SET refresh_token=NULL, status='inactive' WHERE student_id=?",
      [student_id],
    );
  } else {
    // login
    return await db.query(
      "UPDATE students SET refresh_token=?, last_login=NOW(), status='active' WHERE student_id=?",
      [refreshToken, student_id],
    );
  }
};

/* ==============================
   Find Student By Refresh Token
================================ */
export const findStudentByRefreshToken = async (refreshToken) => {
  const [rows] = await db.query(
    "SELECT * FROM students WHERE refresh_token = ?",
    [refreshToken],
  );
  return rows;
};

/* ==============================
   Get Exams By Domain (AS IT IS)
================================ */
export const getExamsByDomain = async (domain_id) => {
  const [rows] = await db.query(
    `SELECT exam_id FROM domain_exams WHERE domain_id = ?`,
    [domain_id],
  );
  return rows;
};

/* ==============================
   📌 Assign Exam To Student
================================ */
export const assignExamToStudent = async (student_id, exam_id) => {
  // await db.query(
  //   "INSERT INTO exam_assignments (student_id, exam_id) VALUES (?, ?)",
  //   [student_id, exam_id],
  // );
  try {
    const [result] = await db.query(
      "INSERT INTO exam_assignments (student_id, exam_id) VALUES (?, ?)",
      [student_id, exam_id],
    );
    return result.insertId; // optional: return inserted ID
  } catch (err) {
    console.error("Failed to assign exam:", err);
    throw err; // propagate error if needed
  }
};

/* ==============================
   📊 Get Assigned Exams For Student
================================ */
export const getStudentExams = async (student_id) => {
  const [rows] = await db.query(
    `SELECT 
       e.exam_id, 
       e.title, 
       e.duration, 
       e.start_time, 
       e.end_time, 
       ea.status AS attempt_status
     FROM exam_assignments ea
     JOIN exams e ON ea.exam_id = e.exam_id
     WHERE ea.student_id = ?`,
    [student_id],
  );

  // Convert to JS Date objects
  return rows.map(r => ({
    ...r,
    start_time: r.start_time ? new Date(r.start_time) : null,
    end_time: r.end_time ? new Date(r.end_time) : null,
  }));
};

export const getAllStudentsWithDetails = async () => {
  const query = `
    SELECT 
      s.student_id,
      s.full_name,
      s.email,
      s.phone_number,
      s.branch,
      s.college,
      d.domain_name,
      e.exam_id,
      e.title AS exam_title,
      ea.status AS assignment_status,
      r.score,
      r.percentage

    FROM students s
    LEFT JOIN domains d ON s.domain_id = d.domain_id
    LEFT JOIN exam_assignments ea ON s.student_id = ea.student_id
    LEFT JOIN exams e ON ea.exam_id = e.exam_id
    LEFT JOIN results r 
      ON s.student_id = r.student_id 
      AND e.exam_id = r.exam_id

    ORDER BY s.student_id DESC;
  `;

  const [rows] = await db.query(query); // ✅ NO callback
  return rows;
};

