import express from "express";
import { getStudentExams } from "../models/studentModel.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { submitExam } from "../models/examModel.js";
import { getStudentResult } from "../models/examModel.js";
import db from "../db.js";
import { fetchStudentResult } from "../controllers/studentAuthController.js";
const router = express.Router();

// protect all routes
router.use(verifyToken);
router.use(requireRole("student"));

// Get exams for logged in student
router.get("/:student_id/exams", async (req, res) => {
  try {
    const { student_id } = req.params;
    const exams = await getStudentExams(student_id);

    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Error fetching exams" });
  }
});

router.post("/submit", verifyToken, async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("USER:", req.user);

    const studentId = req.user.id;// ⚠️ check this!
    const { exam_id, answers } = req.body;

    if (!answers || answers.length === 0) {
      return res.status(400).json({ message: "No answers submitted" });
    }

    let score = 0;

    for (let ans of answers) {

      const [rows] = await db.query(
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

      await db.query(
        "INSERT INTO student_answers (student_id, exam_id, question_id, selected_option_id) VALUES (?, ?, ?, ?)",
        [studentId, exam_id, ans.question_id, ans.selected_option_id]
      );
    }

    res.json({
      score,
      total_questions: answers.length
    });

  } catch (error) {
    console.error("REAL ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});
router.get("/result/:examId", verifyToken, fetchStudentResult);
// router.get("/result/:examId", verifyToken, async (req, res) => {
//   const student_id = req.user.id;
//   const { examId } = req.params;

//   const result = await getStudentResult(student_id, examId);

//   res.json(result);
// });
export default router;