import db from "../db.js";

class ResultModel {
  static async getQuestions(exam_id) {
    const [rows] = await db.query(
      "SELECT question_id, correct_option FROM questions WHERE exam_id=?",
      [exam_id],
    );
    return rows;
  }

  static async getExamMarks(exam_id) {
    const [rows] = await db.query(
      "SELECT total_marks FROM exams WHERE exam_id=?",
      [exam_id],
    );
    return rows[0];
  }

  static async saveResult(data) {
    console.log(data);
    const {
      student_id,
      exam_id,
      total_questions,
      correct_answers,
      wrong_answers,
      percentage,
      score,
    } = data;

    await db.query(
      `INSERT INTO results
      (student_id, exam_id, total_questions, correct_answers, wrong_answers, percentage, score)
      VALUES (?,?,?,?,?,?,?)`,
      [
        student_id,
        exam_id,
        total_questions,
        correct_answers,
        wrong_answers,
        percentage,
        score,
      ],
    );
  }
}

export default ResultModel;