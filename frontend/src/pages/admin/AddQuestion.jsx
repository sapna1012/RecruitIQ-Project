import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { FaQuestionCircle } from "react-icons/fa";
import api from "../../api/axios";
import "./AddQuestion.css";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { prism } from "react-syntax-highlighter/dist/esm/styles/prism";

function AddQuestion() {
  const { examId } = useParams();

  const [question, setQuestion] = useState("");
  const [questionImage, setQuestionImage] = useState(null);

  const [options, setOptions] = useState(["", "", "", ""]);
  const [optionImages, setOptionImages] = useState([null, null, null, null]);

  const [correct, setCorrect] = useState(1);
  const [questionList, setQuestionList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
   const [optionType, setOptionType] = useState("number");
  

  // Fetch questions + exam details
  useEffect(() => {
    // Fetch questions
    api
      .get(`/questions/${examId}`)
      .then((res) => setQuestionList(res.data))
      .catch((err) => console.error("Fetch questions error:", err));

    // Fetch single exam for option_type (RECOMMENDED)
    api
      .get(`/exams/${examId}`)
      .then((res) => {
        console.log("Exam Data:", res.data);
        setOptionType(res.data.option_type || "number");
      })
      .catch((err) => console.error("Fetch exam error:", err));
  }, [examId]);

  // Dynamic option label generator
  const getOptionLabel = (index) => {
    switch (optionType) {
      case "alphabet":
        return String.fromCharCode(65 + index); // A,B,C,D
      case "roman":
        const romans = ["I", "II", "III", "IV", "V", "VI"];
        return romans[index];
      case "number":
      default:
        return index + 1; // 1,2,3,4
    }
  };

  const submitQuestion = async () => {
    // if (!question /*|| options.some((o) => o.trim() === "")*/) {
    //   Swal.fire("Oops", "Fill all fields", "error");
    //   return;
    // }

    const formData = new FormData();
    formData.append("exam_id", examId);
    formData.append("question_text", question);
    formData.append("correct_option", correct);

    options.forEach((o) => formData.append("options[]", o));

    if (questionImage) formData.append("question_image", questionImage);

    optionImages.forEach((img) => {
      if (img) formData.append("option_images", img);
    });

    try {
      if (editIndex !== null) {
        const q = questionList[editIndex];

        await api.put(`/questions/${q.question_id}`, {
          question_text: question,
          correct_option: correct,
          options: options.map((opt, i) => ({
            option_text: opt,
            option_image: q.options[i]?.option_image || null,
          })),
        });

        Swal.fire("Updated!", "Question updated successfully", "success");
        setEditIndex(null);
      } else {
        await api.post("/questions", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        Swal.fire("Added!", "Question added successfully", "success");
      }

      // Reset form
      setQuestion("");
      setOptions(["", "", "", ""]);
      setOptionImages([null, null, null, null]);
      setCorrect(1);
      setQuestionImage(null);

      const res = await api.get(`/questions/${examId}`);
      setQuestionList(res.data);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Operation failed", "error");
    }
  };

  const handleEdit = (index) => {
    const q = questionList[index];
    setQuestion(q.question_text);
    setOptions(q.options.map((o) => o.option_text));
    setCorrect(q.correct_option);
    setEditIndex(index);
  };

  const handleDelete = async (index) => {
    const q = questionList[index];

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This question will be deleted!",
      icon: "warning",
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      await api.delete(`/questions/${q.question_id}`);
      setQuestionList(questionList.filter((_, i) => i !== index));
      Swal.fire("Deleted!", "Question deleted", "success");
    }
  };

  return (
    <div className="add-question-page">
      <div className="question-card">
        <div className="form-header-icon">
          <FaQuestionCircle />
        </div>

        <h2>{editIndex !== null ? "Edit Question" : "Add Questions"}</h2>

        <label>Question</label>
        <textarea
          placeholder="Type your question here..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <label>Question Image</label>
        <input
          type="file"
          onChange={(e) => setQuestionImage(e.target.files[0])}
        />

        <div className="options-grid">
          {options.map((opt, i) => (
            <div key={i} className="option-row">
              <input
                type="text"
                placeholder={`Option ${getOptionLabel(i)}`}
                value={opt}
                onChange={(e) => {
                  const arr = [...options];
                  arr[i] = e.target.value;
                  setOptions(arr);
                }}
              />

              <input
                type="file"
                onChange={(e) => {
                  const imgs = [...optionImages];
                  imgs[i] = e.target.files[0];
                  setOptionImages(imgs);
                }}
              />

              <label className="radio-label">
                <input
                  type="radio"
                  name="correct"
                  checked={correct === i + 1}
                  onChange={() => setCorrect(i + 1)}
                />
                Correct
              </label>
            </div>
          ))}
        </div>

        <button className="add-btn" onClick={submitQuestion}>
          {editIndex !== null ? "Update Question" : "➕ Add Question"}
        </button>
      </div>

      {/* Preview Section */}
      <div className="preview-card">
        <h3>Added Questions</h3>

        {questionList.length === 0 ? (
          <div className="preview-empty">
            <FaQuestionCircle className="preview-empty-icon" />
            <p>No questions added yet</p>
          </div>
        ) : (
          questionList.map((q, index) => (
            <div key={q.question_id} className="preview-question">
              <div className="question-text">
                <p>
                  <strong>Q{index + 1}:</strong>
                </p>

                <SyntaxHighlighter
                
                  language="javascript"
                  style={prism}
                  
                >
                  {q.question_text}
                </SyntaxHighlighter>
              </div>

              {q.question_image && (
                <img
                  src={`http://localhost:5000/uploads/questions/${q.question_image}`}
                  width="200"
                  alt="question"
                />
              )}

              <ul>
                {q.options.map((opt, i) => (
                  <li
                    key={i}
                    className={q.correct_option === i + 1 ? "correct" : ""}
                  >
                    {getOptionLabel(i)}. {opt.option_text}
                    {opt.option_image && (
                      <img
                        src={`http://localhost:5000/uploads/options/${opt.option_image}`}
                        width="100"
                        alt="option"
                      />
                    )}
                  </li>
                ))}
              </ul>

              <div className="question-actions">
                <button className="edit-btn" onClick={() => handleEdit(index)}>
                  ✏️ Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(index)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AddQuestion;
