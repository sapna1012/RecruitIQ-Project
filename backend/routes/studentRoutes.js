import express from "express";
import { getStudentExams } from "../models/studentModel.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";
import { fetchAllStudents } from "../controllers/studentAuthController.js";

const router = express.Router();

// // protect all routes
// router.use(verifyToken);
// router.use(requireRole("student"));

// // Get exams for logged in student
// router.get("/:student_id/exams", async (req, res) => {
//   try {
//     const { student_id } = req.params;
//     const exams = await getStudentExams(student_id);

//     res.json(exams);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching exams" });
//   }
// });

//Only for STUDENTS
router.get(
  "/:student_id/exams",
  verifyToken,
  requireRole("student"),
  async (req, res) => {
    try {
      const { student_id } = req.params;
      const exams = await getStudentExams(student_id);
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Error fetching exams" });
    }
  },
);

// router.get(
//   "/students/:id/exams",
//   verifyToken,
//   requireRole("student"),
//   async (req, res) => {
//     try {
//       const student_id = req.params.id;

//       const [rows] = await db.query(
//         `
//   SELECT 
//     e.exam_id,
//     e.title,
//     e.duration,
//     e.start_time,
//     e.end_time,
//     COALESCE(a.status, 'Assigned') AS attempt_status
//   FROM exam_assignments ea
//   JOIN exams e ON ea.exam_id = e.exam_id
//   WHERE ea.student_id = ?
//   ORDER BY e.start_time ASC
//   `,
//         [student_id],
//       );

//       res.json(rows);
//     } catch (err) {
//       console.log(err);
//       res.status(500).json({ message: "Server Error" });
//     }
//   },
// );

// Only for ADMIN
router.get("/all", verifyToken, requireRole("admin"), fetchAllStudents);

export default router;
