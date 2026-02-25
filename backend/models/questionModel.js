//New Version
// models/questionModel.js
import db from "../db.js";

// Add question
export const addQuestion = async (
  exam_id,
  question_text,
  options,
  correct_option,
) => {
  const sqlQ =
    "INSERT INTO questions (exam_id, question_text, correct_option) VALUES (?, ?, ?)";
  const [result] = await db.query(sqlQ, [
    exam_id,
    question_text,
    correct_option,
  ]);

  const questionId = result.insertId;

  const sqlO =
    "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
  const optionData = options.map((opt, index) => [questionId, index + 1, opt]);

  await db.query(sqlO, [optionData]);

  return questionId;
};

// Get questions by exam
export const getQuestionsByExam = async (exam_id) => {
  const sql = `
    SELECT q.question_id, q.question_text, q.correct_option,
           o.option_number, o.option_text
    FROM questions q
    JOIN options o ON q.question_id = o.question_id
    WHERE q.exam_id = ?
    ORDER BY q.question_id, o.option_number
  `;
  const [rows] = await db.query(sql, [exam_id]);
  return rows;
};

// Update question
export const updateQuestion = async (
  question_id,
  question_text,
  correct_option,
  options,
) => {
  await db.query(
    "UPDATE questions SET question_text = ?, correct_option = ? WHERE question_id = ?",
    [question_text, correct_option, question_id],
  );

  await db.query("DELETE FROM options WHERE question_id = ?", [question_id]);

  const sqlO =
    "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
  const optionData = options.map((opt, index) => [question_id, index + 1, opt]);

  await db.query(sqlO, [optionData]);
};

// Delete question
export const deleteQuestion = async (question_id) => {
  await db.query("DELETE FROM questions WHERE question_id = ?", [question_id]);
};