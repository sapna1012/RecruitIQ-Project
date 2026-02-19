// import express from "express";
// import { verifyToken } from "../middleware/authMiddleware.js";
// import { registerStudentController, getStudentByIdController } from "../controllers/studentauthController.js";
// import { getStudentExams } from "../models/studentModel.js";

// const router = express.Router();

// ✅ Get current logged-in student info
// router.get("/me", verifyToken, getStudentByIdController);

// ✅ Register student + assign exams automatically
// router.post("/register", registerStudentController);

// ✅ Get exams assigned to a student (for dashboard)
import express from "express";
import { getStudentExams } from "../models/studentModel.js";

import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);



// Get exams assigned to a student
router.get("/:student_id/exams", async (req, res) => {
  try {
    const { student_id } = req.params;
    const exams = await getStudentExams(student_id);
    res.json(exams || []);
  } catch (err) {
    console.error("Error fetching exams:", err);
    res.status(500).json({ message: "Server error" });
  }
});



export default router;
