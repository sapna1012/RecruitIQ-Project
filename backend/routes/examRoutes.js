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

    const [rows] = await db.query(
      "SELECT * FROM exams WHERE exam_id = ?",
      [examId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json(rows[0]); // MUST return full row including option_type
  } catch (err) {
    console.error("Fetch single exam error:", err);
    res.status(500).json({ message: "Failed to fetch exam" });
  }
});
// download pdf (admin only)
// router.get("/:examId/download-pdf", requireRole("admin"), async (req, res) => {
//   try {
//     const { examId } = req.params;
//     const results = await getQuestionsByExam(examId);

//     const questionsMap = {};
//     results.forEach((row) => {
//       if (!questionsMap[row.question_id]) {
//         questionsMap[row.question_id] = {
//           question_text: row.question_text,
//           options: [],
//         };
//       }
//       questionsMap[row.question_id].options.push(
//         `${row.option_number}. ${row.option_text}`,
//       );
//     });

//     questionsArray.forEach((q, index) => {
//   if (y > 260) {
//     doc.addPage();
//     y = 20;
//   }

//   const questionLines = doc.splitTextToSize(
//     `${index + 1}. ${q.question_text}`,
//     180
//   );
//   doc.text(questionLines, 10, y);
//   y += questionLines.length * 7;

//   q.options.forEach((opt) => {
//     const optionLines = doc.splitTextToSize(opt, 170);
    
//     if (y > 260) {
//       doc.addPage();
//       y = 20;
//     }

//     doc.text(optionLines, 15, y);
//     y += optionLines.length * 7;
//   });

//   y += 5;
// });

    

//     const pdfData = doc.output();

//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=exam_${examId}.pdf`,
//     );
//     res.setHeader("Content-Type", "application/pdf");
//     res.send(Buffer.from(pdfData, "binary"));
//   } catch (err) {
//     console.error("PDF generation error:", err);
//     res.status(500).json({ message: "PDF generation failed" });
//   }
// });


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
    const romans = ["I","II","III","IV","V","VI","VII","VIII","IX","X"];
    return romans[num - 1] || num;
  }
  if (type === "alphabet") return String.fromCharCode(64 + num); // 1 → A
  return num;
}

// router.get("/:examId/download-pdf", requireRole("admin"), async (req, res) => {
//   try {
//     const { examId } = req.params;

//     // ✅ Get exam (for option_type)
//     const exam = await getExamById(examId);
//     const optionType = exam?.option_type || "number";

//     // ✅ Get questions + options
//     const results = await getQuestionsByExam(examId);

//     // ✅ Format option label
//     function formatOption(number, type) {
//       const num = parseInt(number);

//       if (type === "roman") {
//         const romans = [
//           "I","II","III","IV","V",
//           "VI","VII","VIII","IX","X"
//         ];
//         return romans[num - 1] || num;
//       }

//       if (type === "alphabet") {
//         return String.fromCharCode(64 + num); // 1 → A
//       }

//       return num;
//     }

//     // ✅ Group questions properly
//     const questionsMap = {};

//     results.forEach((row) => {
//       if (!questionsMap[row.question_id]) {
//         questionsMap[row.question_id] = {
//           question_text: row.question_text,
//           options: [],
//         };
//       }

//       const formattedOption = formatOption(
//         row.option_number,
//         optionType
//       );

//       questionsMap[row.question_id].options.push(
//         `${formattedOption}. ${row.option_text}`
//       );
//     });

//     const questionsArray = Object.values(questionsMap);

//     // ================= PDF GENERATION =================
    
//     const doc = new jsPDF();

//     let y = 20;
//     const pageHeight = 280;

//     // ✅ Title
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(16);
//     doc.text("Exam Questions", 105, 12, { align: "center" });

//     y = 25;
//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(12);

//     // ✅ Loop questions
//     questionsArray.forEach((q, index) => {

//       // Page break check
//       if (y > pageHeight) {
//         doc.addPage();
//         y = 20;
//       }

//       // Print Question (ONLY ONCE)
//       const questionText = `${index + 1}. ${q.question_text}`;
//       const questionLines = doc.splitTextToSize(questionText, 180);

//       doc.text(questionLines, 10, y);
//       y += questionLines.length * 7 + 4;

//       // Print Options
//       q.options.forEach((opt) => {

//         if (y > pageHeight) {
//           doc.addPage();
//           y = 20;
//         }

//         const optionLines = doc.splitTextToSize(opt, 170);
//         doc.text(optionLines, 20, y);
//         y += optionLines.length * 7;
//       });

//       y += 8; // Space between questions
//     });

//     // ================= SEND PDF =================
//     const pdfData = doc.output("arraybuffer");

//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=exam_${examId}.pdf`
//     );
//     res.setHeader("Content-Type", "application/pdf");

//     res.send(Buffer.from(pdfData));

//   } catch (err) {
//     console.error("PDF generation error:", err);
//     res.status(500).json({ message: "PDF generation failed" });
//   }
// });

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

    // // ================= PDF generation =================
    // const doc = new jsPDF();
    // let y = 20;
    // const pageHeight = 280;

    // // Title
    // doc.setFont("helvetica", "bold");
    // doc.setFontSize(16);
    // doc.text(exam.title || "Exam Questions", 105, 12, { align: "center" });

    // y += 15;
    // doc.setFont("helvetica", "normal");
    // doc.setFontSize(12);

    // for (let i = 0; i < questionsArray.length; i++) {
    //   const q = questionsArray[i];

    //   // Page break check
    //   if (y > pageHeight) {
    //     doc.addPage();
    //     y = 20;
    //   }

    //   // Question text
    //   const questionLines = doc.splitTextToSize(`${i + 1}. ${q.question_text}`, 180);
    //   doc.text(questionLines, 10, y);
    //   y += questionLines.length * 7 + 2;

    //   // Question image
    //   if (q.question_image) {
    //     const base64Img = await imageToBase64(`http://localhost:5000/uploads/questions/${q.question_image}`);
    //     if (base64Img) {
    //       doc.addImage(base64Img, "JPEG", 10, y, 60, 40); // adjust width/height
    //       y += 45;
    //     }
    //   }

    //   // Options
    //   for (const opt of q.options) {
    //     // Page break check
    //     if (y > pageHeight) {
    //       doc.addPage();
    //       y = 20;
    //     }

    //     const optionLines = doc.splitTextToSize(opt.text, 170);
    //     doc.text(optionLines, 20, y);
    //     y += optionLines.length * 7;

    //     if (opt.image) {
    //       const base64OptImg = await imageToBase64(`http://localhost:5000/uploads/options/${opt.image}`);
    //       if (base64OptImg) {
    //         doc.addImage(base64OptImg, "JPEG", 20, y, 50, 30); // adjust width/height
    //         y += 35;
    //       }
    //     }
    //   }

    //   y += 8; // space between questions
    // }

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
  const questionLines = doc.splitTextToSize(`${i + 1}. ${q.question_text}`, 180);
  if (y + questionLines.length * 7 > pageHeight) {
    doc.addPage();
    y = 20;
  }
  doc.text(questionLines, 10, y);
  y += questionLines.length * 7 + 2;

  // Question image
  if (q.question_image) {
    const imgHeight = 40;
    const base64Img = await imageToBase64(`http://localhost:5000/uploads/questions/${q.question_image}`);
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
      const base64OptImg = await imageToBase64(`http://localhost:5000/uploads/options/${opt.image}`);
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
    res.setHeader("Content-Disposition", `attachment; filename=exam_${examId}.pdf`);
    res.setHeader("Content-Type", "application/pdf");
    res.send(Buffer.from(pdfData));

  } catch (err) {
    console.error("PDF generation error:", err);
    res.status(500).json({ message: "PDF generation failed" });
  }
});


export default router;
