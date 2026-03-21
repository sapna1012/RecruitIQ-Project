import ResultModel from "../models/resultModel.js";

export const submitExam = async (req, res) => {
  try {
    const student_id = req.user.id;
    console.log(req.user);
    console.log(`req.user.id ${req.user.id}`);
    const { exam_id, answers } = req.body;

    if (!answers) {
      return res.status(400).json({ message: "Answers missing" });
    }

    const questions = await ResultModel.getQuestions(exam_id);

    const totalQuestions = questions.length;

    let correct = 0;

    questions.forEach((q) => {
      if (answers[q.question_id] == q.correct_option) {
        correct++;
      }
    });

    const wrong = totalQuestions - correct;

    const exam = await ResultModel.getExamMarks(exam_id);

    const totalMarks = exam.total_marks;

    const percentage = correct / totalQuestions;

    const score = Math.round(percentage * totalMarks);

    await ResultModel.saveResult({
      student_id,
      exam_id,
      total_questions: totalQuestions,
      correct_answers: correct,
      wrong_answers: wrong,
      percentage: percentage * 100,
      score,
    });

    res.json({
      totalQuestions,
      correct,
      wrong,
      percentage: (percentage * 100).toFixed(2),
      score,
      totalMarks,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Result calculation failed" });
  }
};
