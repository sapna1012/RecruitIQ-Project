// routes/examRoutes.js
import express from "express";
import { createExam, getExams } from "../models/examModel.js";
import { getQuestionsByExam } from "../models/questionModel.js";
import { jsPDF } from "jspdf"; // must destructure
const doc = new jsPDF();

const router = express.Router();

// Create exam
router.post("/", (req, res) => {
  const { title, description, duration, total_marks } = req.body;
  createExam(title, description, duration, total_marks, (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ exam_id: result.insertId });
  });
});

// Get all exams
router.get("/", (req, res) => {
  getExams((err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

/// Download PDF with all questions
router.get("/:examId/download-pdf", (req, res) => {
  getQuestionsByExam(req.params.examId, (err, results) => {
    if (err) return res.status(500).send(err);

    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(16);
    doc.text("Exam Questions", 105, 10, { align: "center" });
    doc.setFontSize(12);

    results.forEach((q, index) => {
      doc.text(`${index + 1}. ${q.question_text}`, 10, y);
      y += 8;

     q.options.forEach((opt, i) => {
  doc.text(`${i + 1}. ${opt}`, 15, y);
  y += 7;
});


      y += 5;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    const pdfData = doc.output("arraybuffer");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=exam_${req.params.examId}.pdf`
    );
    res.send(Buffer.from(pdfData));
  });
});


export default router;