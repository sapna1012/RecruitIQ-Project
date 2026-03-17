// //New Version
// // models/questionModel.js
// import db from "../db.js";

// // Add question
// export const addQuestion = async (
//   exam_id,
//   question_text,
//   options,
//   correct_option,
// ) => {
//   const sqlQ =
//     "INSERT INTO questions (exam_id, question_text, correct_option) VALUES (?, ?, ?)";
//   const [result] = await db.query(sqlQ, [
//     exam_id,
//     question_text,
//     correct_option,
//   ]);

//   const questionId = result.insertId;

//   const sqlO =
//     "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//   const optionData = options.map((opt, index) => [questionId, index + 1, opt]);

//   await db.query(sqlO, [optionData]);

//   return questionId;
// };

// // Get questions by exam
// export const getQuestionsByExam = async (exam_id) => {
//   const sql = `
//     SELECT q.question_id, q.question_text, q.correct_option,
//            o.option_number, o.option_text
//     FROM questions q
//     JOIN options o ON q.question_id = o.question_id
//     WHERE q.exam_id = ?
//     ORDER BY q.question_id, o.option_number
//   `;
//   const [rows] = await db.query(sql, [exam_id]);
//   return rows;
// };

// // Update question
// export const updateQuestion = async (
//   question_id,
//   question_text,
//   correct_option,
//   options,
// ) => {
//   await db.query(
//     "UPDATE questions SET question_text = ?, correct_option = ? WHERE question_id = ?",
//     [question_text, correct_option, question_id],
//   );

//   await db.query("DELETE FROM options WHERE question_id = ?", [question_id]);

//   const sqlO =
//     "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//   const optionData = options.map((opt, index) => [question_id, index + 1, opt]);

//   await db.query(sqlO, [optionData]);
// };

// // Delete question
// export const deleteQuestion = async (question_id) => {
//   await db.query("DELETE FROM questions WHERE question_id = ?", [question_id]);
// };

//==========================================================================================================
// import db from "../db.js";

// // ADD QUESTION
// export const addQuestion = async (
//   exam_id,
//   question_text,
//   options,
//   correct_option,
//   questionImage,
//   optionImages,
// ) => {
//   const sqlQ = `
//     INSERT INTO questions
//     (exam_id, question_text, correct_option, question_image)
//     VALUES (?, ?, ?, ?)
//   `;

//   const [result] = await db.query(sqlQ, [
//     exam_id,
//     question_text,
//     correct_option,
//     questionImage,
//   ]);

//   const questionId = result.insertId;

//   const sqlO = `
//     INSERT INTO options
//     (question_id, option_number, option_text, option_image)
//     VALUES ?
//   `;

//   const optionData = options.map((opt, index) => [
//     questionId,
//     index + 1,
//     opt,
//     optionImages[index] ? optionImages[index].filename : null,
//   ]);

//   await db.query(sqlO, [optionData]);

//   return questionId;
// };

// // GET QUESTIONS
// export const getQuestionsByExam = async (exam_id) => {
//   const sql = `
//     SELECT q.question_id, q.question_text, q.correct_option, q.question_image,
//            o.option_number, o.option_text, o.option_image
//     FROM questions q
//     JOIN options o ON q.question_id = o.question_id
//     WHERE q.exam_id = ?
//     ORDER BY q.question_id, o.option_number
//   `;
//   const [rows] = await db.query(sql, [exam_id]);
//   return rows;
// };

// // DELETE
// export const deleteQuestion = async (question_id) => {
//   await db.query("DELETE FROM questions WHERE question_id = ?", [question_id]);
// };
//====================================================================================================================================

import db from "../db.js";

export const addQuestion = async (
  exam_id,
  question_text,
  options,
  correct_option,
  question_image,
  option_images,
) => {
  const [result] = await db.query(
    "INSERT INTO questions (exam_id, question_text, correct_option, question_image) VALUES (?, ?, ?, ?)",
    [exam_id, question_text, correct_option, question_image],
  );

  const questionId = result.insertId;

  if (!options || options.length === 0) {
    throw new Error("Options missing");
  }

  const optionData = options.map((opt, i) => [
    questionId,
    i + 1,
    opt,
    option_images?.[i] || null,
  ]);

  await db.query(
    "INSERT INTO options (question_id, option_number, option_text, option_image) VALUES ?",
    [optionData],
  );

  return questionId;
};

export const getQuestionsByExam = async (exam_id) => {
  const [rows] = await db.query(
    `SELECT q.question_id,q.question_text,q.correct_option,q.question_image,
            o.option_number,o.option_text,o.option_image
     FROM questions q
     JOIN options o ON q.question_id=o.question_id
     WHERE q.exam_id=? ORDER BY q.question_id,o.option_number`,
    [exam_id],
  );
  return rows;
};

export const updateQuestion = async (
  question_id,
  question_text,
  correct_option,
  options,
) => {
  await db.query(
    "UPDATE questions SET question_text=?, correct_option=? WHERE question_id=?",
    [question_text, correct_option, question_id],
  );

  await db.query("DELETE FROM options WHERE question_id=?", [question_id]);

  const optionData = options.map((opt, i) => [
    question_id,
    i + 1,
    opt.option_text || opt,
    opt.option_image || null,
  ]);

  await db.query(
    "INSERT INTO options (question_id, option_number, option_text, option_image) VALUES ?",
    [optionData],
  );
};

export const deleteQuestion = async (question_id) => {
  await db.query("DELETE FROM questions WHERE question_id=?", [question_id]);
};