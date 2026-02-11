// // models/questionModel.js
// import db from "../db.js";

// //add question
// export const addQuestion = (exam_id, question_text, options, correct_option, callback) => {
//   const sqlQ = "INSERT INTO questions (exam_id, question_text, correct_option) VALUES (?, ?, ?)";
//   db.query(sqlQ, [exam_id, question_text, correct_option], (err, result) => {
//     if (err) return callback(err);

//     const questionId = result.insertId;

//     const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//     const optionData = options.map((opt, index) => [questionId, index + 1, opt]);

//     db.query(sqlO, [optionData], callback);
//   });
// };

// //get all questions according to exam
// export const getQuestionsByExam = (exam_id, callback) => {
//   const sql = `
//     SELECT q.question_id, q.question_text, q.correct_option, o.option_number, o.option_text
//     FROM questions q
//     JOIN options o ON q.question_id = o.question_id
//     WHERE q.exam_id = ?
//     ORDER BY q.question_id, o.option_number
//   `;
//   db.query(sql, [exam_id], callback);
// };


// //UPDATE question with correct option
// export const updateQuestion=(question_id, question_text, correct_option, options, callback)=>{
//   const sqlQ = "UPDATE questions SET question_text = ?, correct_option = ? WHERE question_id = ?";
//   db.query(sqlQ, [question_text, correct_option, question_id],(err)=>{
//     if(err) return callback(err);

//     //delete old options
//     const deleteOptions = "DELETE FROM options WHERE question_id = ?";
//     db.query(deleteOptions, [question_id], (err)=>{
//       if(err) return callback(err);

//       //insert new options
//       const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//       const optionData = options.map((opt, index)=>[question_id, index+1, opt]);

//       db.query(sqlO,[optionData], callback);
      
//     });
//   });
// };


// // DELETE question
// export const deleteQuestion = (question_id, callback) => {
//   const sql = "DELETE FROM questions WHERE question_id = ?";
//   db.query(sql, [question_id], callback);
// };

// import db from "../db.js";

/* ===== ADD QUESTION ===== */
// export const addQuestion = (exam_id, question_text, options, correct_option, cb) => {
//   if (!Array.isArray(options) || options.length === 0)
//     return cb(new Error("Options must be a non-empty array"));

//   const sqlQ = "INSERT INTO questions (exam_id, question_text, correct_option) VALUES (?, ?, ?)";
//   db.query(sqlQ, [exam_id, question_text, correct_option], (err, result) => {
//     if (err) return cb(err);
//     const question_id = result.insertId;

//     const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//     const oData = options.map((opt, i) => [question_id, i + 1, opt]);

//     db.query(sqlO, [oData], (err) => {
//       if (err) return cb(err);
//       cb(null, { id: question_id, exam_id, question_text, correct_option, options });
//     });
//   });
// };

// /* ===== GET QUESTIONS BY EXAM ===== */
// export const getQuestionsByExam = (exam_id, cb) => {
//   const sql = `
//     SELECT q.question_id, q.question_text, q.correct_option,
//            o.option_number, o.option_text
//     FROM questions q
//     JOIN options o ON q.question_id = o.question_id
//     WHERE q.exam_id = ?
//     ORDER BY q.question_id, o.option_number
//   `;
//   db.query(sql, [exam_id], (err, rows) => {
//     if (err) return cb(err);

//     const map = {};
//     rows.forEach(r => {
//       if (!map[r.question_id]) {
//         map[r.question_id] = {
//           id: r.question_id,
//           question_text: r.question_text,
//           correct_option: r.correct_option,
//           options: []
//         };
//       }
//       map[r.question_id].options.push(r.option_text);
//     });
//     cb(null, Object.values(map));
//   });
// };

// /* ===== UPDATE QUESTION ===== */
// export const updateQuestion = (id, text, correct, options, cb) => {
//   db.query(
//     "UPDATE questions SET question_text=?, correct_option=? WHERE question_id=?",
//     [text, correct, id],
//     (err) => {
//       if (err) return cb(err);

//       db.query("DELETE FROM options WHERE question_id=?", [id], (err) => {
//         if (err) return cb(err);

//         const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
//         const oData = options.map((opt, i) => [id, i + 1, opt]);

//         db.query(sqlO, [oData], cb);
//       });
//     }
//   );
// };

// /* ===== DELETE QUESTION ===== */
// export const deleteQuestion = (id, cb) => {
//   db.query("DELETE FROM options WHERE question_id=?", [id], (err) => {
//     if (err) return cb(err);
//     db.query("DELETE FROM questions WHERE question_id=?", [id], cb);
//   });
// };

//New Version 
// models/questionModel.js
import db from "../db.js";

// Add question
export const addQuestion = async (exam_id, question_text, options, correct_option) => {
  const sqlQ = "INSERT INTO questions (exam_id, question_text, correct_option) VALUES (?, ?, ?)";
  const [result] = await db.query(sqlQ, [exam_id, question_text, correct_option]);

  const questionId = result.insertId;

  const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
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
export const updateQuestion = async (question_id, question_text, correct_option, options) => {
  await db.query(
    "UPDATE questions SET question_text = ?, correct_option = ? WHERE question_id = ?",
    [question_text, correct_option, question_id]
  );

  await db.query("DELETE FROM options WHERE question_id = ?", [question_id]);

  const sqlO = "INSERT INTO options (question_id, option_number, option_text) VALUES ?";
  const optionData = options.map((opt, index) => [question_id, index + 1, opt]);

  await db.query(sqlO, [optionData]);
};

// Delete question
export const deleteQuestion = async (question_id) => {
  await db.query("DELETE FROM questions WHERE question_id = ?", [question_id]);
};