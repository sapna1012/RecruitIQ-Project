import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { FaQuestionCircle } from "react-icons/fa"; // Professional icon
import "./AddQuestion.css";

function AddQuestion() {
  const { examId } = useParams();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(1);
  const [questionList, setQuestionList] = useState([]);
  const [editIndex, setEditIndex] = useState(null);

 useEffect(() => {
  axios
    .get(
      `http://localhost:5000/questions/${examId}`,
      {
        withCredentials: true   // 👈 required
      }
    )
    .then((res) => setQuestionList(res.data))
    .catch((err) => console.error(err));
}, [examId]);


  // Add or Update
  const submitQuestion = async () => {
    if (!question || options.some((opt) => opt.trim() === "")) {
      Swal.fire("Oops...", "Please fill all fields", "error");
      return;
    }

    try {
      if (editIndex !== null) {
        const q = questionList[editIndex];

        await axios.put(
  `http://localhost:5000/questions/${q.question_id}`,
  {
    question_text: question,
    options,
    correct_option: correct,
  },
  {
    withCredentials: true   // 👈 REQUIRED
  }
);


        const updatedList = [...questionList];
        updatedList[editIndex] = {
          ...q,
          question_text: question,
          correct_option: correct,
          options: options.map((text, i) => ({
            option_number: i + 1,
            option_text: text,
          })),
        };

        setQuestionList(updatedList);
        setEditIndex(null);
        Swal.fire("Updated!", "Question updated in database.", "success");
      } else {
         const res = await axios.post(
  "http://localhost:5000/questions",
  {
    exam_id: examId,
    question_text: question,
    options,
    correct_option: correct,
  },
  {
    withCredentials: true   // 👈 REQUIRED for cookies
  }
);


        // ✅ FIX: construct question object manually
        setQuestionList([
          ...questionList,
          {
            question_id: res.data.questionId,
            question_text: question,
            correct_option: correct,
            options: options.map((text, i) => ({
              option_number: i + 1,
              option_text: text,
            })),
          },
        ]);

        Swal.fire("Added!", "Question added to database.", "success");
      }

      setQuestion("");
      setOptions(["", "", "", ""]);
      setCorrect(1);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Database operation failed", "error");
    }
  };

  // Delete
  const handleDelete = (index) => {
    const q = questionList[index];

    Swal.fire({
      title: "Are you sure?",
      text: "This question will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await axios.delete(
  `http://localhost:5000/questions/${q.question_id}`,
  {
    withCredentials: true   // 👈 REQUIRED
  }
);

        setQuestionList(questionList.filter((_, i) => i !== index));
        Swal.fire("Deleted!", "Question deleted from database.", "success");
      }
    });
  };

  // Edit
  const handleEdit = (index) => {
    const q = questionList[index];
    setQuestion(q.question_text);
    setOptions(q.options.map((o) => o.option_text)); // ✅ FIX
    setCorrect(q.correct_option);
    setEditIndex(index);
  };

  return (
    <div className="add-question-page">
      <div className="question-card">
        {/* Decorative Icon */}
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

        <div className="options-grid">
          {options.map((opt, i) => (
            <div key={i} className="option-row">
              <input
                type="text"
                placeholder={`Option ${String.fromCharCode(65 + i)}`}
                value={opt}
                onChange={(e) => {
                  const newOpt = [...options];
                  newOpt[i] = e.target.value;
                  setOptions(newOpt);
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

      <div className="preview-card">
        <h3>Added Questions</h3>

        {questionList.length === 0 ? (
          <div className="preview-empty">
            <FaQuestionCircle className="preview-empty-icon" />
            <p>No questions added yet</p>
            <span>Start adding questions to see preview here</span>
          </div>
        ) : (
          questionList.map((q, index) => (
            <div key={q.question_id} className="preview-question">
              <strong>
                Q{index + 1}: {q.question_text}
              </strong>

              <ul>
                {q.options.map((opt, i) => (
                  <li
                    key={opt.option_number}
                    className={q.correct_option === i + 1 ? "correct" : ""}
                  >
                    {String.fromCharCode(65 + i)}. {opt.option_text}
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
