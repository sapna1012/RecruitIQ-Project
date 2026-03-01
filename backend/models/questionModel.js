//New Version
// models/questionModel.js
import db from "../db.js";

/* ==========================================================
   ADD QUESTION (Correct Professional Version)
========================================================== */
export const addQuestion = async (
  exam_id,
  question_text,
  options,
  correct_option_index // 0-based index from frontend
) => {
  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    // 1️⃣ Insert question first (without correct_option_id)
    const [questionResult] = await connection.query(
      "INSERT INTO questions (exam_id, question_text) VALUES (?, ?)",
      [exam_id, question_text]
    );

    const questionId = questionResult.insertId;

    let savedCorrectOptionId = null;

    // 2️⃣ Insert options one by one
    for (let i = 0; i < options.length; i++) {
      const [optionResult] = await connection.query(
        "INSERT INTO options (question_id, option_number, option_text) VALUES (?, ?, ?)",
        [questionId, i + 1, options[i]]
      );

      if (i === correct_option_index) {
        savedCorrectOptionId = optionResult.insertId;
      }
    }

    // 3️⃣ Update question with REAL option_id
    await connection.query(
      "UPDATE questions SET correct_option_id = ? WHERE question_id = ?",
      [savedCorrectOptionId, questionId]
    );

    await connection.commit();
    return questionId;

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

/* ==========================================================
   GET QUESTIONS BY EXAM
========================================================== */
export const getQuestionsByExam = async (exam_id) => {
  const sql = `
    SELECT q.question_id, q.question_text, q.correct_option_id,
           o.option_id, o.option_number, o.option_text
    FROM questions q
    JOIN options o ON q.question_id = o.question_id
    WHERE q.exam_id = ?
    ORDER BY q.question_id, o.option_number
  `;
  const [rows] = await db.query(sql, [exam_id]);
  return rows;
};

/* ==========================================================
   UPDATE QUESTION (Correct Version)
========================================================== */
export const updateQuestion = async (
  question_id,
  question_text,
  correct_option_index,
  options
) => {
  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    // 1️⃣ Update only question_text first
    await connection.query(
      "UPDATE questions SET question_text = ? WHERE question_id = ?",
      [question_text, question_id]
    );

    // 2️⃣ Delete old options
    await connection.query(
      "DELETE FROM options WHERE question_id = ?",
      [question_id]
    );

    let savedCorrectOptionId = null;

    // 3️⃣ Insert new options
    for (let i = 0; i < options.length; i++) {
      const [optionResult] = await connection.query(
        "INSERT INTO options (question_id, option_number, option_text) VALUES (?, ?, ?)",
        [question_id, i + 1, options[i]]
      );

      if (i === correct_option_index) {
        savedCorrectOptionId = optionResult.insertId;
      }
    }

    // 4️⃣ Update correct_option_id with new real option_id
    await connection.query(
      "UPDATE questions SET correct_option_id = ? WHERE question_id = ?",
      [savedCorrectOptionId, question_id]
    );

    await connection.commit();

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

/* ==========================================================
   DELETE QUESTION
========================================================== */
export const deleteQuestion = async (question_id) => {
  await db.query("DELETE FROM questions WHERE question_id = ?", [question_id]);
};