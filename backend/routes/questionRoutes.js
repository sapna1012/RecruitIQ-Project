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
import express from "express";
import {
  addQuestion,
  getQuestionsByExam,
  updateQuestion,
  deleteQuestion
} from "../models/questionModel.js";

const router = express.Router();

/* ADD QUESTION */
router.post("/", (req, res) => {
  const { exam_id, question_text, options, correct_option } = req.body;
  addQuestion(exam_id, question_text, options, correct_option, (err, data) => {
    if (err) return res.status(500).json(err);
    res.status(201).json(data);
  });
});

/* GET QUESTIONS BY EXAM */
router.get("/:examId", (req, res) => {
  getQuestionsByExam(req.params.examId, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
});

/* UPDATE QUESTION */
router.put("/:id", (req, res) => {
  const { question_text, correct_option, options } = req.body;
  updateQuestion(req.params.id, question_text, correct_option, options, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Question updated successfully" });
  });
});

/* DELETE QUESTION */
router.delete("/:id", (req, res) => {
  deleteQuestion(req.params.id, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Question deleted successfully" });
  });
});

export default router;
