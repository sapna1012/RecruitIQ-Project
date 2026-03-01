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
//   status,
//   option_type,
//   result_mode,
//   result_display_time
// ) => {
//   const [result] = await db.execute(
//     `INSERT INTO exams 
//      (title, description, duration, total_marks, start_time, end_time, status, option_type, result_mode, result_display_time)
//      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//     [
//       title,
//       description,
//       duration,
//       total_marks,
//       start_time,
//       end_time,
//       status,
//       option_type || "number",
//       result_mode || "immediate",
//       result_display_time || null
//     ]
//   );

//   return result.insertId;
// };

// /* ============================================================
//    ADD QUESTION WITH OPTIONS
// ============================================================ */
// export const addQuestionWithOptions = async (
//   exam_id,
//   question_text,
//   options,
//   correct_option_index
// ) => {
//   const connection = await pool.getConnection();
//   await connection.beginTransaction();

//   try {
//     // 1️⃣ Insert Question
//     const [questionResult] = await connection.execute(
//       `INSERT INTO questions (exam_id, question_text)
//        VALUES (?, ?)`,
//       [exam_id, question_text]
//     );

//     const question_id = questionResult.insertId;

//     // 2️⃣ Insert Options
//     let correct_option_id = null;

//     for (let i = 0; i < options.length; i++) {
//       const [optionResult] = await connection.execute(
//         `INSERT INTO options (question_id, option_number, option_text)
//          VALUES (?, ?, ?)`,
//         [question_id, i + 1, options[i]]
//       );

//       if (i === correct_option_index) {
//         correct_option_id = optionResult.insertId;
//       }
//     }

//     // 3️⃣ Update correct_option_id in questions table
//     await connection.execute(
//       `UPDATE questions 
//        SET correct_option_id = ?
//        WHERE question_id = ?`,
//       [correct_option_id, question_id]
//     );

//     await connection.commit();
//     return { success: true };

//   } catch (err) {
//     await connection.rollback();
//     throw err;
//   } finally {
//     connection.release();
//   }
// };


// /* ============================================================
//    SUBMIT EXAM (SAVE ANSWERS + CALCULATE SCORE)
// ============================================================ */
// export const submitExam = async (student_id, exam_id, answers) => {
//   const connection = await pool.getConnection();
//   await connection.beginTransaction();

//   try {
//     // 1️⃣ Save student answers
//     for (const ans of answers) {
//       await connection.execute(
//         `INSERT INTO student_answers
//         (student_id, exam_id, question_id, selected_option_id)
//         VALUES (?, ?, ?, ?)`,
//         [
//           student_id,
//           exam_id,
//           ans.question_id,
//           ans.selected_option_id,
//         ]
//       );
//     }

//     // 2️⃣ Get correct answers
//     const [questions] = await connection.execute(
//       `SELECT question_id, correct_option_id
//        FROM questions
//        WHERE exam_id = ?`,
//       [exam_id]
//     );

//     // 3️⃣ Calculate Score (COMPARE IDs ONLY)
//     let score = 0;

//     questions.forEach((q) => {
//       const studentAnswer = answers.find(
//         (a) => a.question_id === q.question_id
//       );

//       if (
//         studentAnswer &&
//         studentAnswer.selected_option_id === q.correct_option_id
//       ) {
//         score++;
//       }
//     });

//     // 4️⃣ Save result
//     await connection.execute(
//       `INSERT INTO results
//       (student_id, exam_id, score, total_questions, submitted_at)
//       VALUES (?, ?, ?, ?, NOW())`,
//       [student_id, exam_id, score, questions.length]
//     );

//     await connection.commit();

//     return {
//       score,
//       total_questions: questions.length,
//     };

//   } catch (err) {
//     await connection.rollback();
//     throw err;
//   } finally {
//     connection.release();
//   }
// };


// /* ============================================================
//    GET RESULT FOR PARTICULAR STUDENT
// ============================================================ */
// export const getStudentResult = async (student_id, exam_id) => {
//   const [rows] = await pool.execute(
//     `
//     SELECT 
//       q.question_id,
//       q.question_text,
//       q.correct_option_id,
//       sa.selected_option_id,
//       o_correct.option_text AS correct_option_text,
//       o_selected.option_text AS selected_option_text
//     FROM questions q
//     LEFT JOIN student_answers sa
//       ON sa.question_id = q.question_id
//       AND sa.student_id = ?
//       AND sa.exam_id = ?
//     LEFT JOIN options o_correct
//       ON o_correct.option_id = q.correct_option_id
//     LEFT JOIN options o_selected
//       ON o_selected.option_id = sa.selected_option_id
//     WHERE q.exam_id = ?
//     `,
//     [student_id, exam_id, exam_id]
//   );

//   let score = 0;

//   rows.forEach((row) => {
//     if (row.selected_option_id === row.correct_option_id) {
//       score++;
//     }
//   });

//   return {
//     score,
//     total: rows.length,
//     details: rows,
//   };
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

// export const getExamById = async (examId) => {
//   const [rows] = await db.query(
//     "SELECT * FROM exams WHERE exam_id = ?",
//     [examId]
//   );

//   return rows[0];
// };

// models/examModel.js
import pool from "../db.js";

/* ============================================================
   CREATE EXAM
============================================================ */
export const createExam = async (
  title,
  description,
  duration,
  total_marks,
  start_time,
  end_time,
  status,
  option_type = "number",
  result_mode = "immediate",
  result_display_time = null
) => {
  const [result] = await pool.execute(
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
      option_type,
      result_mode,
      result_display_time,
    ]
  );

  return result.insertId;
};

/* ============================================================
   DOMAIN FUNCTIONS
============================================================ */

export const createDomain = async (domain_name) => {
  const [result] = await pool.execute(
    "INSERT INTO domains (domain_name) VALUES (?)",
    [domain_name]
  );
  return result.insertId;
};

export const mapExamToDomain = async (domain_id, exam_id) => {
  await pool.execute(
    "INSERT INTO domain_exams (domain_id, exam_id) VALUES (?, ?)",
    [domain_id, exam_id]
  );
};

/* ============================================================
   ADD QUESTION WITH OPTIONS
============================================================ */
export const addQuestionWithOptions = async (
  exam_id,
  question_text,
  options,
  correct_option_index // 0-based index
) => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();

  try {
    // 1️⃣ Insert question
    const [questionResult] = await connection.execute(
      `INSERT INTO questions (exam_id, question_text)
       VALUES (?, ?)`,
      [exam_id, question_text]
    );

    const question_id = questionResult.insertId;

    // 2️⃣ Insert options
    let correct_option_id = null;

    for (let i = 0; i < options.length; i++) {
      const [optionResult] = await connection.execute(
        `INSERT INTO options (question_id, option_number, option_text)
         VALUES (?, ?, ?)`,
        [question_id, i + 1, options[i]]
      );

      if (i === correct_option_index) {
        correct_option_id = optionResult.insertId;
      }
    }

    // 3️⃣ Save correct_option_id
    await connection.execute(
      `UPDATE questions 
       SET correct_option_id = ?
       WHERE question_id = ?`,
      [correct_option_id, question_id]
    );

    await connection.commit();
    return question_id;

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

/* ============================================================
   SUBMIT EXAM (SAVE ANSWERS + CALCULATE SCORE)
============================================================ */
export const submitExam = async (studentId, exam_id, answers) => {

  // 🔥 DELETE OLD ANSWERS FIRST
  await pool.execute(
    "DELETE FROM student_answers WHERE student_id = ? AND exam_id = ?",
    [studentId, exam_id]
  );

  let score = 0;

  for (let ans of answers) {

    const [rows] = await pool.execute(
      "SELECT correct_option_id FROM questions WHERE question_id = ?",
      [ans.question_id]
    );

    if (rows.length > 0) {
      if (
        Number(rows[0].correct_option_id) ===
        Number(ans.selected_option_id)
      ) {
        score++;
      }
    }

    await pool.execute(
      "INSERT INTO student_answers (student_id, exam_id, question_id, selected_option_id) VALUES (?, ?, ?, ?)",
      [studentId, exam_id, ans.question_id, ans.selected_option_id]
    );
  }

  return {
    score,
    total_questions: answers.length
  };
};
/* ============================================================
   GET RESULT FOR PARTICULAR STUDENT
============================================================ */
// export const getStudentResult = async (student_id, exam_id) => {
//   const [rows] = await pool.execute(
//     `
//     SELECT 
//       q.question_id,
//       q.question_text,
//       q.correct_option_id,
//       sa.selected_option_id,
//       o_correct.option_text AS correct_option_text,
//       o_selected.option_text AS selected_option_text
//     FROM questions q
//     INNER JOIN student_answers sa
//       ON sa.question_id = q.question_id
//       AND sa.student_id = ?
//       AND sa.exam_id = ?
//     LEFT JOIN options o_correct
//       ON o_correct.option_id = q.correct_option_id
//     LEFT JOIN options o_selected
//       ON o_selected.option_id = sa.selected_option_id
//     WHERE q.exam_id = ?
//     ORDER BY q.question_id
//     `,
//     [student_id, exam_id, exam_id]
//   );

//   if (rows.length === 0) {
//     return null;
//   }

//   let correct = 0;

//   rows.forEach((row) => {
//     if (
//       Number(row.selected_option_id) ===
//       Number(row.correct_option_id)
//     ) {
//       correct++;
//     }
//   });

//   const totalQuestions = rows.length;
//   const incorrect = totalQuestions - correct;

//   // Fetch passing score
//   const [examData] = await pool.execute(
//     "SELECT passing_score FROM exams WHERE exam_id = ?",
//     [exam_id]
//   );

//   const passingScore = examData[0]?.passing_score || 40;

//   return {
//     totalQuestions,
//     correct,
//     incorrect,
//     passingScore,
//     details: rows,
//   };
// };

export const getStudentResult = async (studentId, examId) => {

  const [totalRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM student_answers
     WHERE student_id = ? AND exam_id = ?`,
    [studentId, examId]
  );

  const totalQuestions = totalRows[0].total;

  const [correctRows] = await pool.execute(
    `SELECT COUNT(*) AS correct
     FROM student_answers sa
     JOIN questions q ON sa.question_id = q.question_id
     WHERE sa.student_id = ?
     AND sa.exam_id = ?
     AND sa.selected_option_id = q.correct_option_id`,
    [studentId, examId]
  );

  const correct = correctRows[0].correct;

  return {
    totalQuestions,
    correct,
    incorrect: totalQuestions - correct,
    passingScore: 40
  };
};
/* ============================================================
   GET EXAMS
============================================================ */
export const getExams = async () => {
  const [rows] = await pool.query("SELECT * FROM exams");
  return rows;
};

export const getExamById = async (exam_id) => {
  const [rows] = await pool.query(
    "SELECT * FROM exams WHERE exam_id = ?",
    [exam_id]
  );
  return rows[0];
};

