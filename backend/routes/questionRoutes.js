// import express from "express";
// import {
//   addQuestion,
//   getQuestionsByExam,
//   updateQuestion,
//   deleteQuestion,
// } from "../models/questionModel.js";

// import { verifyToken } from "../middleware/authMiddleware.js";
// import { requireRole } from "../middleware/roleMiddleware.js";

// const router = express.Router();

// // protect all routes
// router.use(verifyToken);

// // add question (admin only)
// router.post("/", requireRole("admin"), async (req, res) => {
//   try {
//     const { exam_id, question_text, options, correct_option } = req.body;

//     const questionId = await addQuestion(
//       exam_id,
//       question_text,
//       options,
//       correct_option,
//     );

//     res.status(201).json({
//       message: "Question added successfully",
//       questionId,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to add question" });
//   }
// });

// // get questions by exam (admin and student)
// router.get("/:examId", async (req, res) => {
//   try {
//     const { examId } = req.params;

//     const results = await getQuestionsByExam(examId);

//     const questionsMap = {};

//     results.forEach((row) => {
//       if (!questionsMap[row.question_id]) {
//         questionsMap[row.question_id] = {
//           question_id: row.question_id,
//           question_text: row.question_text,
//           correct_option: row.correct_option,
//           options: [],
//         };
//       }

//       questionsMap[row.question_id].options.push({
//         option_number: row.option_number,
//         option_text: row.option_text,
//       });
//     });

//     res.json(Object.values(questionsMap));
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Error fetching questions" });
//   }
// });

// // update question (admin only)
// router.put("/:id", requireRole("admin"), async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { question_text, correct_option, options } = req.body;

//     await updateQuestion(id, question_text, correct_option, options);

//     res.json({ message: "Question updated successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to update question" });
//   }
// });

// // delete question (admin only)
// router.delete("/:id", requireRole("admin"), async (req, res) => {
//   try {
//     const { id } = req.params;

//     await deleteQuestion(id);

//     res.json({ message: "Question deleted successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to delete question" });
//   }
// });

// export default router;

//==============================================================================================

// import express from "express";
// import {
//   addQuestion,
//   getQuestionsByExam,
//   deleteQuestion,
// } from "../models/questionModel.js";

// import { verifyToken } from "../middleware/authMiddleware.js";
// import { requireRole } from "../middleware/roleMiddleware.js";
// import { upload } from "../middleware/upload.js";

// const router = express.Router();

// router.use(verifyToken);

// // ADD QUESTION WITH IMAGES
// router.post(
//   "/",
//   requireRole("admin"),
//   upload.fields([
//     { name: "questionImage", maxCount: 1 },
//     { name: "optionImages", maxCount: 4 },
//   ]),
//   async (req, res) => {
//     try {
//       const { exam_id, question_text, correct_option, options } = req.body;

//       const questionImage = req.files.questionImage
//         ? req.files.questionImage[0].filename
//         : null;

//       const optionImages = req.files.optionImages || [];

//       const questionId = await addQuestion(
//         exam_id,
//         question_text,
//         JSON.parse(options),
//         correct_option,
//         questionImage,
//         optionImages,
//       );

//       res.status(201).json({ message: "Question added", questionId });
//     } catch (err) {
//       console.error(err);
//       res.status(500).json({ message: "Failed to add question" });
//     }
//   },
// );

// // GET QUESTIONS
// router.get("/:examId", async (req, res) => {
//   const results = await getQuestionsByExam(req.params.examId);

//   const map = {};
//   results.forEach((row) => {
//     if (!map[row.question_id]) {
//       map[row.question_id] = {
//         question_id: row.question_id,
//         question_text: row.question_text,
//         question_image: row.question_image,
//         correct_option: row.correct_option,
//         options: [],
//       };
//     }

//     map[row.question_id].options.push({
//       option_number: row.option_number,
//       option_text: row.option_text,
//       option_image: row.option_image,
//     });
//   });

//   res.json(Object.values(map));
// });

// // DELETE
// router.delete("/:id", requireRole("admin"), async (req, res) => {
//   await deleteQuestion(req.params.id);
//   res.json({ message: "Question deleted" });
// });

// export default router;

import express from "express";
import multer from "multer";
import path from "path";
import {
  addQuestion,
  getQuestionsByExam,
  updateQuestion,
  deleteQuestion,
} from "../models/questionModel.js";

const router = express.Router();

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "question_image") {
      cb(null, "uploads/questions");
    } else {
      cb(null, "uploads/options");
    }
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ADD QUESTION
router.post(
  "/",
  upload.fields([
    { name: "question_image", maxCount: 1 },
    { name: "option_images", maxCount: 4 },
  ]),
  async (req, res) => {
    try {
      let options = req.body["options[]"] || req.body.options;

      if (!Array.isArray(options)) {
        options = [options];
      }

      const questionImage = req.files?.question_image
        ? req.files.question_image[0].filename
        : null;

      const optionImages = req.files?.option_images
        ? req.files.option_images.map((f) => f.filename)
        : [];

      const questionId = await addQuestion(
        req.body.exam_id,
        req.body.question_text,
        options,
        req.body.correct_option,
        questionImage,
        optionImages,
      );

      res.status(201).json({ message: "Question added", questionId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to add question" });
    }
  },
);

// GET QUESTIONS
router.get("/:examId", async (req, res) => {
  const rows = await getQuestionsByExam(req.params.examId);

  const map = {};
  rows.forEach((r) => {
    if (!map[r.question_id]) {
      map[r.question_id] = {
        question_id: r.question_id,
        question_text: r.question_text,
        correct_option: r.correct_option,
        question_image: r.question_image,
        options: [],
      };
    }

    map[r.question_id].options.push({
      option_number: r.option_number,
      option_text: r.option_text,
      option_image: r.option_image,
    });
  });

  res.json(Object.values(map));
});

// UPDATE QUESTION
router.put("/:id", async (req, res) => {
  await updateQuestion(
    req.params.id,
    req.body.question_text,
    req.body.correct_option,
    req.body.options,
  );
  res.json({ message: "Updated" });
});

// DELETE QUESTION
router.delete("/:id", async (req, res) => {
  await deleteQuestion(req.params.id);
  res.json({ message: "Deleted" });
});

export default router;