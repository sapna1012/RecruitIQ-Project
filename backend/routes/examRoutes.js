import db from "../db.js";
import express from "express";
import {
  createExam,
  createDomain,
  mapExamToDomain,
  getExams,
  getExamById,
} from "../models/examModel.js";
import { getQuestionsByExam } from "../models/questionModel.js";
import { jsPDF } from "jspdf";
import fetch from "node-fetch"; // npm i node-fetch
import { verifyToken } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// protect all routes
router.use(verifyToken);

// create exam (admin only)
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const {
      title,
      description,
      duration,
      total_marks,
      start_time,
      end_time,
      domainType,
      domain_id,
      new_domain_name,

      // ✅ NEW FIELDS
      option_type,
      result_mode,
      result_display_time,
    } = req.body;

    const status = "UPCOMING";

    const examId = await createExam(
      title,
      description,
      duration,
      total_marks,
      start_time,
      end_time,
      status,
      option_type,
      result_mode,
      result_mode === "scheduled" ? result_display_time : null,
    );
    let finalDomainId;

    if (domainType === "existing") {
      finalDomainId = domain_id;
    } else if (domainType === "new") {
      finalDomainId = await createDomain(new_domain_name);
    }

    await mapExamToDomain(finalDomainId, examId);

    res.status(201).json({
      message: "Exam created successfully",
      exam_id: examId,
    });
  } catch (err) {
    console.error("Create exam error:", err);
    res.status(500).json({ message: "Failed to create exam" });
  }
});

// ✅ get all exams (admin and student)
router.get("/", async (req, res) => {
  try {
    const exams = await getExams();
    res.json(exams);
  } catch (err) {
    console.error("Fetch exams error:", err);
    res.status(500).json({ message: "Failed to fetch exams" });
  }
});

// ✅ get single exam by id
router.get("/:examId", async (req, res) => {
  try {
    const { examId } = req.params;

    const exam = await getExamById(examId);

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json(exam);
  } catch (err) {
    console.error("Fetch single exam error:", err);
    res.status(500).json({ message: "Failed to fetch exam" });
  }
});
//get all exams (admin and student)
router.get("/", async (req, res) => {
  try {
    const exams = await getExams();
    res.json(exams);
  } catch (err) {
    console.error("Fetch exams error:", err);
    res.status(500).json({ message: "Failed to fetch exams" });
  }
});
///get single exam by id
router.get("/:examId", async (req, res) => {
  try {
    const { examId } = req.params;

    const [rows] = await db.query("SELECT * FROM exams WHERE exam_id = ?", [
      examId,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json(rows[0]); // MUST return full row including option_type
  } catch (err) {
    console.error("Fetch single exam error:", err);
    res.status(500).json({ message: "Failed to fetch exam" });
  }
});
//Attempted test
router.get(
  "/attempt/:attempt_id",
  verifyToken, // ✅ first verify JWT token
  requireRole("student"), // ✅ then check role
  async (req, res) => {
    const { attempt_id } = req.params;
    const student_id = req.user.id; // populated by verifyToken

    try {
      const [rows] = await db.query(
        "SELECT * FROM student_exam_attempts WHERE attempt_id = ? AND student_id = ?",
        [attempt_id, student_id],
      );

      if (rows.length === 0)
        return res
          .status(404)
          .json({ message: "Attempt not found or access denied" });

      res.json(rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server Error" });
    }
  },
);
async function imageToBase64(url) {
  try {
    const res = await fetch(url);
    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    return base64;
  } catch (err) {
    console.error("Image conversion failed:", url, err);
    return null;
  }
}

// Option formatter
function formatOption(number, type) {
  const num = parseInt(number);
  if (type === "roman") {
    const romans = [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
    ];
    return romans[num - 1] || num;
  }
  if (type === "alphabet") return String.fromCharCode(64 + num); // 1 → A
  return num;
}

router.get("/:examId/download-pdf", requireRole("admin"), async (req, res) => {
  try {
    const { examId } = req.params;

    // Fetch exam
    const exam = await getExamById(examId);
    const optionType = exam?.option_type || "number";

    // Fetch questions + options
    const results = await getQuestionsByExam(examId);

    // Group questions
    const questionsMap = {};
    results.forEach((row) => {
      if (!questionsMap[row.question_id]) {
        questionsMap[row.question_id] = {
          question_text: row.question_text,
          question_image: row.question_image || null,
          options: [],
        };
      }
      questionsMap[row.question_id].options.push({
        text: `${formatOption(row.option_number, optionType)}. ${row.option_text}`,
        image: row.option_image || null,
      });
    });
    const questionsArray = Object.values(questionsMap);

    const doc = new jsPDF();
    let y = 20;
    const pageHeight = 280;

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(exam.title || "Exam Questions", 105, 12, { align: "center" });

    y += 15;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    for (let i = 0; i < questionsArray.length; i++) {
      const q = questionsArray[i];

      // Question text
      const questionLines = doc.splitTextToSize(
        `${i + 1}. ${q.question_text}`,
        180,
      );
      if (y + questionLines.length * 7 > pageHeight) {
        doc.addPage();
        y = 20;
      }
      doc.text(questionLines, 10, y);
      y += questionLines.length * 7 + 2;

      // Question image
      if (q.question_image) {
        const imgHeight = 40;
        const base64Img = await imageToBase64(
          `http://localhost:5000/uploads/questions/${q.question_image}`,
        );
        if (base64Img) {
          if (y + imgHeight > pageHeight) {
            doc.addPage();
            y = 20;
          }
          doc.addImage(base64Img, "JPEG", 10, y, 60, imgHeight);
          y += imgHeight + 5; // 5px padding after image
        }
      }

      // Options
      for (const opt of q.options) {
        const optionLines = doc.splitTextToSize(opt.text, 170);
        if (y + optionLines.length * 7 > pageHeight) {
          doc.addPage();
          y = 20;
        }
        doc.text(optionLines, 20, y);
        y += optionLines.length * 7 + 2;

        if (opt.image) {
          const optImgHeight = 30;
          const base64OptImg = await imageToBase64(
            `http://localhost:5000/uploads/options/${opt.image}`,
          );
          if (base64OptImg) {
            if (y + optImgHeight > pageHeight) {
              doc.addPage();
              y = 20;
            }
            doc.addImage(base64OptImg, "JPEG", 20, y, 50, optImgHeight);
            y += optImgHeight + 5; // 5px padding
          }
        }
      }

      y += 8; // space between questions
    }

    // ================= Send PDF =================
    const pdfData = doc.output("arraybuffer");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=exam_${examId}.pdf`,
    );
    res.setHeader("Content-Type", "application/pdf");
    res.send(Buffer.from(pdfData));
  } catch (err) {
    console.error("PDF generation error:", err);
    res.status(500).json({ message: "PDF generation failed" });
  }
});

router.post("/start-exam", async (req, res) => {
  try {
    const { student_id, exam_id } = req.body;

    const [examRows] = await db.query("SELECT * FROM exams WHERE exam_id=?", [
      exam_id,
    ]);

    if (examRows.length === 0)
      return res.status(404).json({ message: "Exam not found" });

    const exam = examRows[0];

    const now = new Date();

    const startTime = exam.start_time ? new Date(exam.start_time) : null;
    const endTime = exam.end_time ? new Date(exam.end_time) : null;

    if (startTime && now < startTime)
      return res.status(400).json({ message: "Exam not started yet" });

    if (endTime && now > endTime)
      return res.status(400).json({ message: "Exam finished" });

    // ⭐ CHECK EXISTING ATTEMPT
    const [attemptRows] = await db.query(
      "SELECT * FROM student_exam_attempts WHERE student_id=? AND exam_id=?",
      [student_id, exam_id],
    );

    if (attemptRows.length > 0) {
      return res.json({
        success: true,
        attempt_id: attemptRows[0].attempt_id,
        resume: true,
      });
    }

    // ⭐ CREATE NEW ATTEMPT
    const [insertResult] = await db.query(
      "INSERT INTO student_exam_attempts(student_id,exam_id,started_at,status) VALUES(?,?,NOW(),'started')",
      [student_id, exam_id],
    );

    return res.json({
      success: true,
      attempt_id: insertResult.insertId,
      resume: false,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.post("/submit-exam", async (req, res) => {
  const { attempt_id, answers } = req.body;

  const [attemptRows] = await db.query(
    "SELECT * FROM student_exam_attempts WHERE attempt_id=?",
    [attempt_id],
  );
  const attempt = attemptRows[0];

  const [examRows] = await db.query("SELECT * FROM exams WHERE exam_id=?", [
    attempt.exam_id,
  ]);
  const examData = examRows[0];

  const now = new Date();

  const endTime = examData.end_time ? new Date(examData.end_time) : null;
  if (endTime && now > endTime) {
    await db.query(
      "UPDATE student_exam_attempts SET status='locked' WHERE attempt_id=?",
      [attempt_id],
    );
    return res.status(400).json({ message: "Time Over" });
  }

  // SAVE ANSWERS HERE

  await db.query(
    "UPDATE student_exam_attempts SET status='submitted', submitted_at=NOW() WHERE attempt_id=?",
    [attempt_id],
  );
  res.json({ message: "Exam Submitted" });
});

export default router;
