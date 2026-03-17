import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios"; // centralized axios
import "./ExamManagement.css";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { prism } from "react-syntax-highlighter/dist/esm/styles/prism";

import {
  FaSearch,
  FaFileAlt,
  FaCalendarAlt,
  FaCheckCircle,
  FaUserGraduate,
  FaInfoCircle,
  FaChevronDown,
  FaChevronUp,
  FaEdit,
  FaTrash,
  FaTimes,
  FaDownload,
  FaPrint,
} from "react-icons/fa";

/* ================= STATS ================= */
const stats = [
  { label: "Total Exams", value: 4, icon: <FaFileAlt /> },
  { label: "Scheduled", value: 2, icon: <FaCalendarAlt /> },
  { label: "Completed", value: 1, icon: <FaCheckCircle /> },
  { label: "Total Students", value: 135, icon: <FaUserGraduate /> },
];
/* ================= OPTION FORMATTER ================= */
const formatOptionLabel = (num, type) => {
  if (type === "number") return num;

  if (type === "alphabet") {
    return String.fromCharCode(64 + num);
  }

  if (type === "roman") {
    const romans = [
      "",
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
    ];
    return romans[num] || num;
  }

  return num;
};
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
      const res = await api.get("/exams"); // centralized axios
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
      const res = await api.get(`/questions/${examId}`);

      const formattedQuestions = res.data.map((q) => ({
        ...q,
        options: q.options.map((opt, i) => ({
          option_number: i + 1,
          option_text: opt.option_text || "",
          option_image: opt.option_image || null,
        })),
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
    const questionId = q.question_id || q.id;
    if (!questionId) return;

    const confirm = window.confirm(
      "Are you sure you want to delete this question?",
    );
    if (!confirm) return;

    try {
      await api.delete(`/questions/${questionId}`);
      setQuestions((prev) =>
        prev.filter((quest) => (quest.question_id || quest.id) !== questionId),
      );
      Swal.fire("Deleted!", "Question deleted from database.", "success");
    } catch (err) {
      console.error("Failed to delete question:", err);
      Swal.fire("Error", "Failed to delete question from database.", "error");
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
      const res = await api.get(`/exams/${exam.exam_id}/download-pdf`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `${exam.title}_questions.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download PDF failed", err);
      alert("Failed to download PDF");
    }
  };

  /* ================= PRINT ================= */
  const handlePrint = async (exam) => {
    const printWindow = window.open("", "_blank", "width=900,height=650");
    if (!printWindow) {
      alert("Popup blocked! Please allow popups.");
      return;
    }

    try {
      const res = await api.get(`/questions/${exam.exam_id}`);
      const questions = res.data;

      function escapeHtml(text) {
        return text
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      }

      const questionsHtml = questions
        .map((q, index) => {
          const isProgramming =
            q.question_text.includes("\n") ||
            /{|}|;|#include|console\.log|int |public |def |class /.test(
              q.question_text,
            );

          const questionContent = isProgramming
            ? `<pre class="program">${index + 1}. ${escapeHtml(q.question_text)}</pre>`
            : `<p><b>${index + 1}. ${q.question_text}</b></p>`;

          // Include question image if exists
          const questionImage = q.question_image
            ? `<img src="http://localhost:5000/uploads/questions/${q.question_image}" style="max-width:200px; display:block; margin-top:5px;" />`
            : "";

          // Options HTML with images
          const optionsHtml = q.options
            .map(
              (opt) =>
                `<p class="option">${formatOptionLabel(
                  opt.option_number,
                  exam.option_type,
                )}. ${opt.option_text || ""}</p>` +
                (opt.option_image
                  ? `<img src="http://localhost:5000/uploads/options/${opt.option_image}" style="max-width:150px; display:block; margin:5px 0;" />`
                  : ""),
            )
            .join("");

          return `
          <div class="question">
            ${questionContent}
            ${questionImage}
            ${optionsHtml}
          </div>
        `;
        })
        .join("");

      printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${exam.title}</title>
          <style>
            body { font-family: Arial; padding: 40px; }
            h1 { text-align: center; }
            .question { margin-bottom: 16px; font-weight: bold; }
            .option { margin-left: 20px; font-weight: normal; }
            .program { font-family: monospace; white-space: pre-wrap; margin: 0; padding: 0; font-weight: bold; }
            img { margin-top: 5px; }
            @media print { .program { page-break-inside: avoid; } }
          </style>
        </head>
        <body>
          <h1>${exam.title}</h1>
          <p><b>Description:</b> ${exam.description}</p>
          <p><b>Duration:</b> ${exam.duration} minutes</p>
          <p><b>Total Marks:</b> ${exam.total_marks}</p>
          <hr />
          ${questionsHtml}
          <script>window.onload = function(){ window.print(); }</script>
        </body>
      </html>
    `);
      printWindow.document.close();
    } catch (err) {
      console.error("Print failed:", err);
      printWindow.close();
      alert("Failed to print questions");
    }
  };

  const filteredExams = exams.filter((exam) =>
    exam.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="main-content">
      <div className="dashboard">
        <div className="header">
          <h1>Exam Management</h1>
          {/* <div className="us">John Doe</div> */}
        </div>

        <div className="stats">
          {stats.map((item) => (
            <div className="stat-card" key={item.label}>
              <div className="stat-icon">{item.icon}</div>
              <p>{item.label}</p>
              <h2>{item.value}</h2>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Quick overview of all exams with details and actions</h2>
            <button
              className="primary-btn"
              onClick={() => navigate("/create-exam")}
            >
              + Create Exam
            </button>
          </div>

          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input
              className="search-sub"
              placeholder="Search exams by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Duration</th>
                <th>Marks</th>
                <th>Info</th>
                <th>Print</th>
                <th>Download</th>
              </tr>
            </thead>
            <tbody>
              {filteredExams.map((exam) => (
                <tr key={exam.exam_id}>
                  <td>
                    <b>{exam.title}</b>
                    <p>{exam.description}</p>
                  </td>
                  <td>{exam.duration} min</td>
                  <td>{exam.total_marks}</td>
                  <td>
                    <FaInfoCircle
                      className="info-icon"
                      style={{ cursor: "pointer" }}
                      onClick={async () => {
                        setSelectedExam(exam);
                        await fetchQuestionsByExam(exam.exam_id);
                      }}
                    />
                  </td>
                  <td>
                    <button
                      className="print-btn"
                      onClick={() => handlePrint(exam)}
                      title="Print"
                    >
                      <FaPrint />
                    </button>
                  </td>
                  <td>
                    <FaDownload
                      style={{ cursor: "pointer" }}
                      onClick={() => handleDownloadPDF(exam)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
                  <p>Loading...</p>
                ) : questions.length > 0 ? (
                  questions.map((q, index) => (
                    <div key={q.question_id} className="question-card">
                      <div className="question-row">
                        {/\n|{|}|console\.log|int |def |class /.test(
                          q.question_text,
                        ) ? (
                          <SyntaxHighlighter
                            language="javascript"
                            style={prism}
                            showLineNumbers
                          >
                            {q.question_text}
                          </SyntaxHighlighter>
                        ) : (
                          <span>
                            {index + 1}. {q.question_text}
                          </span>
                        )}

                        <div className="question-actions">
                          <FaEdit
                            className="action-icon edit"
                            onClick={() => handleEdit(q)}
                          />

                          <FaTrash
                            className="action-icon delete"
                            onClick={() => handleDelete(q)}
                          />

                          {openIndex === index ? (
                            <FaChevronUp onClick={() => setOpenIndex(null)} />
                          ) : (
                            <FaChevronDown
                              onClick={() => setOpenIndex(index)}
                            />
                          )}
                        </div>
                      </div>

                      {q.question_image && (
                        <img
                          src={`http://localhost:5000/uploads/questions/${q.question_image}`}
                          alt="question"
                          className="question-image"
                        />
                      )}

                      {openIndex === index && (
                        <div className="options-box">
                          {/* {q.options.map((opt) => (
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
                              {opt.option_image && (
                                <img
                                  src={`http://localhost:5000/uploads/options/${opt.option_image}`}
                                  alt="option"
                                  className="option-image"
                                />
                              )}
                            </div>
                          ))} */}
                          {q.options.map((opt) => (
                            <div
                              key={opt.option_number}
                              className={
                                opt.option_number === q.correct_option
                                  ? "correct-option"
                                  : ""
                              }
                            >
                              <div>
                                {formatOptionLabel(
                                  opt.option_number,
                                  selectedExam.option_type,
                                )}
                                {opt.option_text && (
                                  <span> {opt.option_text}</span>
                                )}
                              </div>

                              {opt.option_image && (
                                <img
                                  src={`http://localhost:5000/uploads/options/${opt.option_image}`}
                                  alt="option"
                                  style={{
                                    maxWidth: "120px",
                                    marginTop: "5px",
                                    display: "block",
                                  }}
                                />
                              )}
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
      </div>
    </div>
  );
}
