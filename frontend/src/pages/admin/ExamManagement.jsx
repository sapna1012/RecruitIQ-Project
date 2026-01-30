<<<<<<< Updated upstream
=======
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import "./ExamManagement.css";
>>>>>>> Stashed changes

import { useNavigate } from "react-router-dom";
import "./ExamManagement.css";
import {
  FaSearch,
  FaFileAlt,
  FaCalendarAlt,
  FaCheckCircle,
  FaUserGraduate,
} from "react-icons/fa"; // Import icons

const stats = [
  { label: "Total Exams", value: 4, icon: <FaFileAlt /> },
  { label: "Scheduled", value: 2, icon: <FaCalendarAlt /> },
  { label: "Completed", value: 1, icon: <FaCheckCircle /> },
  { label: "Total Students", value: 135, icon: <FaUserGraduate /> },
];

<<<<<<< Updated upstream
const exams = [
  {
    title: "React.js Advanced Concepts",
    description:
      "Comprehensive assessment covering advanced React patterns, hooks, and performance optimization",
    duration: "60 min",
    questions: 50,
    passing: "80%",
    scheduled: "Jan 22, 2026 10:00 AM",
    students: 45,
  },
  {
    title: "Data Structures & Algorithms",
    description:
      "In-depth evaluation of DSA concepts including trees, graphs, and dynamic programming",
    duration: "90 min",
    questions: 40,
    passing: "75%",
    scheduled: "Jan 25, 2026 2:00 PM",
    students: 38,
  },
  {
    title: "Python Programming Basics",
    description: "Fundamental Python concepts and practical problem-solving",
    duration: "60 min",
    questions: 45,
    passing: "80%",
    scheduled: "Jan 15, 2026",
    students: 52,
  },
  {
    title: "Full Stack Development Assessment",
    description:
      "Comprehensive test covering frontend, backend, and database concepts",
    duration: "120 min",
    questions: 60,
    passing: "85%",
    scheduled: "Not scheduled",
    students: 0,
  },
];
=======
/* ================= COMPONENT ================= */
export default function ExamManagement() {
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  /* ================= FETCH EXAMS ================= */
  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await axios.get("http://localhost:5000/exams");
      setExams(res.data);
    } catch (err) {
      console.error("Failed to fetch exams:", err);
    }
  };

  /* ================= FETCH QUESTIONS ================= */
const fetchQuestionsByExam = async (examId) => {
  try {
    setLoading(true);
    setQuestions([]);
    const res = await axios.get(`http://localhost:5000/questions/${examId}`);

    const formattedQuestions = res.data.map(q => ({
      ...q,
      options: q.options.map((opt, i) => ({
        option_number: i + 1,
        option_text: opt.option_text || opt, 
      }))
    }));

    setQuestions(formattedQuestions);
  } catch (err) {
    console.error("Fetch questions failed", err);
    Swal.fire("Error", "Failed to fetch questions", "error");
  } finally {
    setLoading(false);
  }
};


  /* ================= DELETE QUESTION ================= */
  const handleDelete = async (q) => {
    const questionId = q.question_id; // must exist
    if (!questionId) return Swal.fire("Error", "Question ID missing", "error");

    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This question will be deleted from the database!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return;

    try {
      await axios.delete(`http://localhost:5000/questions/${questionId}`);
      setQuestions((prev) =>
        prev.filter((quest) => quest.question_id !== questionId)
      );
      Swal.fire("Deleted!", "Question deleted successfully.", "success");
    } catch (err) {
      console.error("Delete failed:", err);
      Swal.fire("Error", "Failed to delete question", "error");
    }
  };

  /* ================= EDIT QUESTION ================= */
  const handleEdit = (question) => {
    navigate(`/add-question/${selectedExam.exam_id}`, {
      state: { questionData: { ...question, options: [...question.options] } },
    });
  };

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = async (exam) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/exams/${exam.exam_id}/download-pdf`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = `${exam.title}_questions.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download PDF failed", err);
      Swal.fire("Error", "Failed to download PDF", "error");
    }
  };

  /* ================= FILTERED EXAMS ================= */
  const filteredExams = exams.filter((exam) =>
    exam.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
>>>>>>> Stashed changes

export default function App() {
    const navigate = useNavigate(); 
  return (
    <div className="page">
      <div className="dashboard">
        {/* Header */}
        <div className="header">
          <div>
            <h1>Exam Management</h1>
          </div>
          <div className="us">John Doe</div>
        </div>

        {/* Stats */}
        <div className="stats">
          {stats.map((item) => (
            <div className="stat-card" key={item.label}>
              <div className="stat-icon">{item.icon}</div>
              <p className="stat-label">{item.label}</p>
              <h2>{item.value}</h2>
            </div>
          ))}
        </div>

        {/* Exams */}
        <div className="card">
          <div className="card-header">
            <h3>All Exams</h3>
            <button
              className="primary-btn"
              onClick={() => navigate("/create-exam")}
            >
              + Create New Exam
            </button>
          </div>

          {/* Search Bar with Icon */}
          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input className="search-sub" placeholder="Search exams..." />
          </div>

          <table>
            <thead>
              <tr>
                <th>Exam Title</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Passing %</th>
                <th>Scheduled</th>
                <th>Students</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.title}>
                  <td>
<<<<<<< Updated upstream
                    <strong>{exam.title}</strong>
                    <p className="muted">{exam.description}</p>
=======
                    <b>{exam.title}</b>
                    <p>{exam.description}</p>
                  </td>
                  <td>{exam.duration} min</td>
                  <td>{exam.total_marks}</td>
                  <td>
                    <FaInfoCircle
                      className="info-icon"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedExam(exam);
                        setOpenIndex(null);
                        fetchQuestionsByExam(exam.exam_id);
                      }}
                    />
                  </td>
                  <td>
                    <FaDownload
                      style={{ cursor: "pointer" }}
                      onClick={() => handleDownloadPDF(exam)}
                    />
>>>>>>> Stashed changes
                  </td>
                  <td>{exam.duration}</td>
                  <td>{exam.questions}</td>
                  <td>{exam.passing}</td>
                  <td>{exam.scheduled}</td>
                  <td>{exam.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
<<<<<<< Updated upstream
=======

        {/* ================= POPUP ================= */}
        {selectedExam && (
          <div className="popup-overlay">
            <div className="popup-card">
              <div className="popup-header">
                <h3>{selectedExam.title} – Questions</h3>
                <FaTimes
                  className="close-icon"
                  onClick={() => setSelectedExam(null)}
                />
              </div>

              <div className="popup-body">
                {loading ? (
                  <p>Loading questions...</p>
                ) : questions.length > 0 ? (
                  questions.map((q, index) => (
                    <div key={q.question_id} className="question-card">
                      <div className="question-row">
                        <span>
                          {index + 1}. {q.question_text}
                        </span>

                        <div className="question-actions">
                          {/* Edit */}
                          <FaEdit
                            className="action-icon edit"
                            onClick={() => handleEdit(q)}
                          />
                          {/* Delete */}
                          <FaTrash
                            className="action-icon delete"
                            onClick={() => handleDelete(q)}
                          />
                          {/* Expand/Collapse */}
                          {openIndex === index ? (
                            <FaChevronUp
                              onClick={() => setOpenIndex(null)}
                            />
                          ) : (
                            <FaChevronDown
                              onClick={() => setOpenIndex(index)}
                            />
                          )}
                        </div>
                      </div>

                      {/* Options */}
                      {openIndex === index && q.options && (
                        <div className="options-box">
                          {q.options
                            .sort((a, b) => a.option_number - b.option_number)
                            .map((opt) => (
                              <div
                                key={opt.option_number}
                                className={
                                  opt.option_number === q.correct_option
                                    ? "correct-option"
                                    : ""
                                }
                              >
                                {String.fromCharCode(64 + opt.option_number)}.{" "}
                                {opt.option_text}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p>No questions found</p>
                )}

                <button
                  className="primary-btn"
                  style={{ marginTop: "16px" }}
                  onClick={() =>
                    navigate(`/add-question/${selectedExam.exam_id}`)
                  }
                >
                  + Add Question
                </button>
              </div>
            </div>
          </div>
        )}
>>>>>>> Stashed changes
      </div>
    </div>
  );
}
