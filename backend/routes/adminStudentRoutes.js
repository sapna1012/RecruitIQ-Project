// routes/adminStudentRoutes.js

import express from "express";
import { getStudentExams } from "../models/studentModel.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin gets exams of any student
router.get(
  "/students/:student_id/exams",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const student_id = req.params.student_id;

      const exams = await getStudentExams(student_id);

      res.json(exams);
    } catch (error) {
      console.error("Admin student exams error:", error);
      res.status(500).json({ message: "Error fetching exams" });
    }
  },
);

export default router;