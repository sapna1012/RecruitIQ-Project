// routes/examRoutes.js
// import express from "express";
// import { createExam, getExams } from "../models/examModel.js";
// import { getQuestionsByExam } from "../models/questionModel.js";
// import { jsPDF } from "jspdf"; // must destructure
// const doc = new jsPDF();

// const router = express.Router();

// // Create exam
// router.post("/", (req, res) => {
//   const { title, description, duration, total_marks } = req.body;
//   createExam(title, description, duration, total_marks, (err, result) => {
//     if (err) return res.status(500).send(err);
//     res.json({ exam_id: result.insertId });
//   });
// });

// // Get all exams
// router.get("/", (req, res) => {
//   getExams((err, result) => {
//     if (err) return res.status(500).send(err);
//     res.json(result);
//   });
// });

// /// Download PDF with all questions
// router.get("/:examId/download-pdf", (req, res) => {
//   getQuestionsByExam(req.params.examId, (err, results) => {
//     if (err) return res.status(500).send(err);

//     const doc = new jsPDF();
//     let y = 20;

//     doc.setFontSize(16);
//     doc.text("Exam Questions", 105, 10, { align: "center" });
//     doc.setFontSize(12);

//     results.forEach((q, index) => {
//       doc.text(`${index + 1}. ${q.question_text}`, 10, y);
//       y += 8;

//      q.options.forEach((opt, i) => {
//   doc.text(`${i + 1}. ${opt}`, 15, y);
//   y += 7;
// });


//       y += 5;
//       if (y > 280) {
//         doc.addPage();
//         y = 20;
//       }
//     });

//     const pdfData = doc.output("arraybuffer");
//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=exam_${req.params.examId}.pdf`
//     );
//     res.send(Buffer.from(pdfData));
//   });
// });


// export default router;


// routes/examRoutes.js
import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  createExam,
  createDomain,
  mapExamToDomain,
  getExams
} from "../models/examModel.js";
import { getQuestionsByExam } from "../models/questionModel.js";
import { jsPDF } from "jspdf";

const router = express.Router();
router.use(verifyToken);

// Create exam + domain mapping
router.post("/", async (req, res) => {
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
      new_domain_name
    } = req.body;

    const status = "UPCOMING";

    // create exam
    const examId = await createExam(
      title,
      description,
      duration,
      total_marks,
      start_time,
      end_time,
      status
    );

    let finalDomainId;

    if (domainType === "existing") {
      finalDomainId = domain_id;
    } else if (domainType === "new") {
      finalDomainId = await createDomain(new_domain_name);
    }

    // map exam to domain
    await mapExamToDomain(finalDomainId, examId);

    res.status(201).json({
      message: "Exam created successfully",
      exam_id: examId
    });

  } catch (err) {
    console.error("Create exam error:", err);
    res.status(500).json({ message: "Failed to create exam" });
  }
});

// Get all exams
router.get("/", async (req, res) => {
  try {
    const exams = await getExams();
    res.json(exams);
  } catch (err) {
    console.error("Fetch exams error:", err);
    res.status(500).json({ message: "Failed to fetch exams" });
  }
});


// Download PDF with all questions
router.get("/:examId/download-pdf", async (req, res) => {
  try {
    const { examId } = req.params;
    const results = await getQuestionsByExam(examId);

    const questionsMap = {};
    results.forEach(row => {
      if (!questionsMap[row.question_id]) {
        questionsMap[row.question_id] = {
          question_text: row.question_text,
          options: []
        };
      }
      questionsMap[row.question_id].options.push(
        `${row.option_number}. ${row.option_text}`
      );
    });

    const questionsArray = Object.values(questionsMap);

    const doc = new jsPDF();
    let y = 20;

    doc.setFontSize(16);
    doc.text("Exam Questions", 105, 10, { align: "center" });

    doc.setFontSize(12);
    questionsArray.forEach((q, index) => {
      doc.text(`${index + 1}. ${q.question_text}`, 10, y);
      y += 8;

      q.options.forEach(opt => {
        doc.text(opt, 15, y);
        y += 7;
      });

      y += 5;

      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });

    const pdfData = doc.output();
    res.setHeader("Content-Disposition", `attachment; filename=exam_${examId}.pdf`);
    res.setHeader("Content-Type", "application/pdf");
    res.send(Buffer.from(pdfData, "binary"));

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "PDF generation failed" });
  }
});



export default router;