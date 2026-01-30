import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import "./AddQuestion.css";
import Swal from 'sweetalert2';

function AddQuestion() {
  const { examId } = useParams();

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correct, setCorrect] = useState(1);
  const [questionList, setQuestionList] = useState([]);
  const [editIndex, setEditIndex] = useState(null); // Which question is being edited

  // Load questions from DB on component mount
  useEffect(() => {
    axios.get(`http://localhost:5000/questions/${examId}`)
      .then(res => setQuestionList(res.data))
      .catch(err => console.error(err));
  }, [examId]);

  // Add or update question
  const submitQuestion = async () => {
    if (!question || options.some(opt => opt.trim() === "")) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Please fill all fields",
      });
      return;
    }

    try {
      if (editIndex !== null) {
        // ✅ UPDATE QUESTION
        const q = questionList[editIndex];
        await axios.put(`http://localhost:5000/questions/${q.id}`, {
          question_text: question,
          options,
          correct_option: correct
        });

        // Update UI after DB confirms
        const updatedList = [...questionList];
        updatedList[editIndex] = {
          ...q,
          question_text: question,
          options,
          correct_option: correct
        };
        setQuestionList(updatedList);
        setEditIndex(null);

        Swal.fire("Updated!", "Question updated in database.", "success");

      } else {
        // ✅ ADD NEW QUESTION
        const res = await axios.post("http://localhost:5000/questions", {
          exam_id: examId,
          question_text: question,
          options,
          correct_option: correct
        });

        setQuestionList([...questionList, res.data]);
        Swal.fire("Added!", "Question added to database.", "success");
      }

      // Reset form
      setQuestion("");
      setOptions(["", "", "", ""]);
      setCorrect(1);

    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Database operation failed", "error");
    }
  };

  // Delete question
  const handleDelete = (index) => {
    const q = questionList[index];

    Swal.fire({
      title: 'Are you sure?',
      text: "This question will be deleted!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#4f46e5',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`http://localhost:5000/questions/${q.id}`);
          setQuestionList(questionList.filter((_, i) => i !== index));
          Swal.fire("Deleted!", "Question deleted from database.", "success");
        } catch (err) {
          console.error(err);
          Swal.fire("Error", "Failed to delete question from database", "error");
        }
      }
    });
  };

  // Load question data into form for editing
  const handleEdit = (index) => {
    const q = questionList[index];
    setQuestion(q.question_text);
    setOptions(q.options);
    setCorrect(q.correct_option);
    setEditIndex(index);
  };

  return (
    <div className="add-question-page">
      {/* ===== Question Form ===== */}
      <div className="question-card">
        <h2>{editIndex !== null ? "Edit Question" : "Add Questions"}</h2>
        <p className="subtitle">Exam ID: {examId}</p>

        <label>Question</label>
        <textarea
          placeholder="Enter your question here..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <div className="options-grid">
          {options.map((opt, i) => (
            <div key={i} className="option-row">
              <input
                type="text"
                placeholder={`Option ${i + 1}`}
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

      {/* ===== Preview Questions ===== */}
      <div className="preview-card">
        <h3>Added Questions</h3>
        {questionList.length === 0 && <p className="muted">No questions added yet</p>}

        {questionList.map((q, index) => (
          <div key={q.id} className="preview-question">
            <strong>Q{index + 1}: {q.question_text}</strong>

            <ul>
              {q.options.map((opt, i) => (
                <li key={i} className={q.correct_option === i + 1 ? "correct" : ""}>
                  {String.fromCharCode(65 + i)}. {opt}
                </li>
              ))}
            </ul>

            {/* Edit & Delete Buttons */}
            <div className="question-actions">
              <button className="edit-btn" onClick={() => handleEdit(index)}>✏️ Edit</button>
              <button className="delete-btn" onClick={() => handleDelete(index)}>🗑️ Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AddQuestion;
