import {
  addQuestion,
  getQuestionsByExam,
  updateQuestion,
  deleteQuestion,
} from "../models/questionModel.js";

// ADD
export const createQuestion = async (req, res) => {
  try {
    const { exam_id, question_text, correct_option } = req.body;
    const options = req.body["options[]"] || [];

    const questionImage = req.files["question_image"]
      ? req.files["question_image"][0].filename
      : null;

    const optionImages = req.files["option_images"]
      ? req.files["option_images"].map((f) => f.filename)
      : [];

    await addQuestion(
      exam_id,
      question_text,
      correct_option,
      questionImage,
      options,
      optionImages,
    );

    res.json({ message: "Question added successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add question" });
  }
};

// GET
export const getQuestions = async (req, res) => {
  try {
    const { examId } = req.params;
    const rows = await getQuestionsByExam(examId);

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
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Fetch failed" });
  }
};

// UPDATE
export const editQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { question_text, correct_option } = req.body;
    const options = req.body["options[]"] || [];

    const questionImage = req.files["question_image"]
      ? req.files["question_image"][0].filename
      : null;

    const optionImages = req.files["option_images"]
      ? req.files["option_images"].map((f) => f.filename)
      : [];

    await updateQuestion(
      id,
      question_text,
      correct_option,
      questionImage,
      options,
      optionImages,
    );

    res.json({ message: "Question updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// DELETE
export const removeQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    await deleteQuestion(id);
    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};