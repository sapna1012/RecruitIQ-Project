import express from "express";
import { getStudentExams } from "../models/studentModel.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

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

export default router;