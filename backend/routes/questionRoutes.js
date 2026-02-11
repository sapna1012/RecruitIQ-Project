// routes/questionRoutes.js
// import express from "express";
// import { addQuestion, getQuestionsByExam, updateQuestion, deleteQuestion} from "../models/questionModel.js";

// const router = express.Router();

// router.post("/", (req, res) => {
//   const { exam_id, question_text, options, correct_option } = req.body;
//   addQuestion(exam_id, question_text, options, correct_option, (err) => {
//     if (err) return res.status(500).send(err);
//     res.send("Question added successfully");
//   });
// });

// router.get("/:examId", (req, res) => {
//   const { examId } = req.params;
//   getQuestionsByExam(examId, (err, results) => {
//     if (err) return res.status(500).send(err);

//     const questionsMap = {};
//     results.forEach(row => {
//       if (!questionsMap[row.question_id]) {
//         questionsMap[row.question_id] = {
//           question_id: row.question_id,
//           question_text: row.question_text,
//           correct_option: row.correct_option,
//           options: []
//         };
//       }
//       questionsMap[row.question_id].options.push({
//         option_number: row.option_number,
//         option_text: row.option_text
//       });
//     });

//     res.json(Object.values(questionsMap));
//   });
// });

// router.put("/:id", (req, res) => {
//   const { id } = req.params;
//   const { question_text, correct_option, options } = req.body;

//   updateQuestion(id, question_text, correct_option, options, (err) => {
//     if (err) return res.status(500).send(err);
//     res.send("Question updated successfully");
//   });
// });

// router.delete("/:id",(req,res)=>{
//   const { id } = req.params;
//   deleteQuestion(id,(err)=>{
//     if(err) return res.status(500).send(err);
//     res.send("Question deleted Successfully");
//   });
// });

// export default router;
// 

//New Version of Code
// routes/questionRoutes.js
import express from "express";
import {
  addQuestion,
  getQuestionsByExam,
  updateQuestion,
  deleteQuestion
} from "../models/questionModel.js";

const router = express.Router();

// Add question
router.post("/", async (req, res) => {
  try {
    const { exam_id, question_text, options, correct_option } = req.body;

    const questionId = await addQuestion(exam_id, question_text, options, correct_option);

    res.status(201).json({
      message: "Question added successfully",
      questionId
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add question" });
  }
});

// Get questions by exam
router.get("/:examId", async (req, res) => {
  try {
    const { examId } = req.params;

    const results = await getQuestionsByExam(examId);

    const questionsMap = {};

    results.forEach(row => {
      if (!questionsMap[row.question_id]) {
        questionsMap[row.question_id] = {
          question_id: row.question_id,
          question_text: row.question_text,
          correct_option: row.correct_option,
          options: []
        };
      }

      questionsMap[row.question_id].options.push({
        option_number: row.option_number,
        option_text: row.option_text
      });
    });

    res.json(Object.values(questionsMap));

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching questions" });
  }
});

// Update question
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { question_text, correct_option, options } = req.body;

    await updateQuestion(id, question_text, correct_option, options);

    res.json({ message: "Question updated successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update question" });
  }
});

// Delete question
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await deleteQuestion(id);

    res.json({ message: "Question deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete question" });
  }
});

export default router;