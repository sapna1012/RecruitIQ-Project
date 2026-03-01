import express from "express";
import {
  addQuestion,
  getQuestionsByExam,
  updateQuestion,
  deleteQuestion,
} from "../models/questionModel.js";

import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// protect all routes
router.use(verifyToken);

// add question (admin only)
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { exam_id, question_text, options, correct_option_index } = req.body;

    const questionId = await addQuestion(
      exam_id,
      question_text,
      options,
      correct_option_index,
    );

    res.status(201).json({
      message: "Question added successfully",
      questionId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add question" });
  }
});

// get questions by exam (admin and student)
router.get("/:examId", async (req, res) => {
  try {
    const { examId } = req.params;

    const results = await getQuestionsByExam(examId);

    const questionsMap = {};

    results.forEach((row) => {
      if (!questionsMap[row.question_id]) {
        questionsMap[row.question_id] = {
          question_id: row.question_id,
          question_text: row.question_text,
          correct_option_id: row.correct_option_id,
          options: [],
        };
      }

      questionsMap[row.question_id].options.push({
        option_id: row.option_id,
        option_number: row.option_number,
        option_text: row.option_text,
      });
    });

    res.json(Object.values(questionsMap));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching questions" });
  }
});

// update question (admin only)
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const { question_text, correct_option_index, options } = req.body;

    await updateQuestion(id, question_text, correct_option_index, options);

    res.json({ message: "Question updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update question" });
  }
});

// delete question (admin only)
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;

    await deleteQuestion(id);

    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete question" });
  }
});

export default router;