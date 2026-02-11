// import express from "express";
// import {
//   registerStudent,
//   getExamsByDomain,
//   assignExamToStudent,
//   getStudentExams
// } from "../models/studentModel.js";

// const router = express.Router();

// router.get("/register", (req, res) => {
//   res.send("Student register route working");
// });

// // ✅ Student Registration + Auto Assign Exams
// router.post("/register", async (req, res) => {
//   try {
//     const { name, email,phone,branch,college, password, domain_id } = req.body;

//      if (!domain_id) {
//       return res.status(400).json({ message: "Domain is required" });
//     }

//     // Save student
//     const studentId = await registerStudent({
//       name,
//       email,
//       phone,
//       branch,
//       college,
//       domain_id,
//       password,
      
//     });

//     // Get domain exams
//     const exams = await getExamsByDomain(domain_id);

//     // Assign exams to student
//     for (let exam of exams) {
//       await assignExamToStudent(studentId, exam.exam_id);
//     }

//     res.status(201).json({
//       message: "Student registered and exams assigned successfully",
//       studentId
//     });

//   } catch (error) {
//   console.error("REGISTER ERROR:", error);
//   res.status(500).json({
//     message: error.sqlMessage || error.message
//   });
// }

// });


// // ✅ Get exams for logged in student
// router.get("/:student_id/exams", async (req, res) => {
//   try {
//     const { student_id } = req.params;
//     const exams = await getStudentExams(student_id);

//     res.json(exams);
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching exams" });
//   }
// });

// export default router;

import express from "express";
import {
  registerStudent,
  getExamsByDomain,
  assignExamToStudent,
  getStudentExams
} from "../models/studentModel.js";

const router = express.Router();

// ✅ Student Registration + Auto Assign Exams
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, branch, college, password, domain_id } = req.body;

    if (!domain_id) {
      return res.status(400).json({ message: "Domain is required" });
    }

    // Save student
    const studentId = await registerStudent({
      name,
      email,
      phone,
      branch,
      college,
      password,
      domain_id
    });

    // ✅ Get exams for selected domain
    const exams = await getExamsByDomain(domain_id);

    // ✅ Assign exams safely
    for (let exam of exams) {
      await assignExamToStudent(studentId, exam.exam_id);
    }

    res.status(201).json({
      message: "Student registered & exams assigned",
      studentId
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({
      message: error.sqlMessage || error.message
    });
  }
});

//Get exams for logged in student
router.get("/:student_id/exams", async (req, res) => {
  try {
    const { student_id } = req.params;
    const exams = await getStudentExams(student_id);
    console.log(exams);
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Error fetching exams" });
  }
});
// router.get("/:id/exams", async (req, res) => {
//   const studentId = req.params.id;
//   try {
//     const [exams] = await db.query(
//       `SELECT e.exam_id, e.title, e.duration, e.start_time, e.domain_id
//        FROM exams e
//        JOIN student_exams se ON e.exam_id = se.exam_id
//        WHERE se.student_id = ?`,
//       [studentId]
//     );
//     res.json(exams);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to fetch exams" });
//   }
// });
// Get questions for a specific exam
router.get("/:examId/questions", async (req, res) => {
  const { examId } = req.params;
  try {
    // Find the domain of the exam
    const [examData] = await db.query(
      "SELECT domain_id FROM exams WHERE exam_id = ?",
      [examId]
    );
    if (!examData.length) return res.status(404).json({ error: "Exam not found" });

    const domainId = examData[0].domain_id;

    // Get questions for that domain
    const [questions] = await db.query(
      "SELECT question_id, question_text, options FROM questions WHERE domain_id = ?",
      [domainId]
    );

    res.json(questions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
});

export default router;
