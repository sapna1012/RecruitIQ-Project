import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from 'sweetalert2'; 
import axios from "axios";
import "./ExamManagement.css";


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
 FaPrint
} from "react-icons/fa";

/* ================= STATS ================= */
const stats = [
  { label: "Total Exams", value: 4, icon: <FaFileAlt /> },
  { label: "Scheduled", value: 2, icon: <FaCalendarAlt /> },
  { label: "Completed", value: 1, icon: <FaCheckCircle /> },
  { label: "Total Students", value: 135, icon: <FaUserGraduate /> },
];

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
      const res = await axios.get("http://localhost:5000/exams", {
  withCredentials: true
});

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
    const res = await axios.get(
  `http://localhost:5000/questions/${examId}`,
  {
    withCredentials: true   // 👈 REQUIRED for cookies
  }
);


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
/* ================= DELETE QUESTION (Database) ================= */
const handleDelete = async (q) => {
  const questionId = q.question_id || q.id; // fallback to id
  if (!questionId) {
    console.error("Question ID is missing!", q);
    return;
  }

  const confirm = window.confirm("Are you sure you want to delete this question?");
  if (!confirm) return;

  try {
   await axios.delete(
  `http://localhost:5000/questions/${questionId}`,
  {
    withCredentials: true   // 👈 REQUIRED
  }
);


    // Update local state
    setQuestions(prev => prev.filter(quest => (quest.question_id || quest.id) !== questionId));

    Swal.fire("Deleted!", "Question deleted from database.", "success");
  } catch (err) {
    console.error("Failed to delete question:", err);
    Swal.fire("Error", "Failed to delete question from database.", "error");
  }
};


  /* ================= EDIT QUESTION (AUTOFILL SAFE) ================= */
  const handleEdit = (question) => {
    navigate(`/add-question/${selectedExam.exam_id}`, {
      state: {
        questionData: {
          ...question,
          options: [...question.options], // IMPORTANT: clone
        },
      },
    });
  };

  /* ================= DOWNLOAD PDF ================= */
  const handleDownloadPDF = async (exam) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/exams/${exam.exam_id}/download-pdf`,{
    withCredentials: true   // 👈 REQUIRED
  },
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
      alert("Failed to download PDF");
    }
  };

  //print functio..
const handlePrint = async (exam) => {
  // ✅ OPEN WINDOW FIRST (important!)
  const printWindow = window.open("", "_blank", "width=900,height=650");

  if (!printWindow) {
    alert("Popup blocked! Please allow popups.");
    return;
  }

  try {
    // 1️⃣ Fetch questions
    const res = await axios.get(
      `http://localhost:5000/questions/${exam.exam_id}`, {
    withCredentials: true   // 👈 REQUIRED
  }
    );

    const questions = res.data.map(q => ({
      ...q,
      options: q.options.map((opt, i) => ({
        option_number: i + 1,
        option_text: opt.option_text || opt
      }))
    }));

    // 2️⃣ Build HTML
    const questionsHtml = questions.map((q, index) => `
      <div class="question">
        <p><b>${index + 1}. ${q.question_text}</b></p>
        ${q.options.map(opt => `
          <p class="option">
            ${String.fromCharCode(64 + opt.option_number)}. ${opt.option_text}
          </p>
        `).join("")}
      </div>
    `).join("");

    // 3️⃣ Write to window
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${exam.title}</title>
          <style>
            body { font-family: Arial; padding: 40px; }
            h1 { text-align: center; }
            .question { margin-bottom: 16px; }
            .option { margin-left: 20px; }
          </style>
        </head>
        <body>
          <h1>${exam.title}</h1>
          <p><b>Description:</b> ${exam.description}</p>
          <p><b>Duration:</b> ${exam.duration} minutes</p>
          <p><b>Total Marks:</b> ${exam.total_marks}</p>
          <hr />
          ${questionsHtml}
          <script>
            window.onload = function () {
              window.print();
            };
          </script>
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



  /* ================= FILTERED EXAMS ================= */
  const filteredExams = exams.filter((exam) =>
    exam.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="main-content">
      
      <div className="dashboard">
        {/* HEADER */}
        <div className="header">
          <h1>Exam Management</h1>
          <div className="us">John Doe</div>
        </div>

        {/* STATS */}
        <div className="stats">
          {stats.map((item) => (
            <div className="stat-card" key={item.label}>
              <div className="stat-icon">{item.icon}</div>
              <p>{item.label}</p>
              <h2>{item.value}</h2>
            </div>
          ))}
        </div>

        {/* CARD */}
        <div className="card">
          <div className="card-header">
            <h2>Exam Management</h2>
            <button
              className="primary-btn"
              onClick={() => navigate("/create-exam")}
            >
              + Create Exam
            </button>
          </div>

          {/* SEARCH */}
          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input
              className="search-sub"
              placeholder="Search exams by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* TABLE */}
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

        {/* <td>
          <FaInfoCircle
            style={{ cursor: "pointer" }}
            onClick={() => fetchQuestionsByExam(exam.exam_id)}
          />
        </td> */}

        <td>
  <FaInfoCircle
  className="info-icon"
    style={{ cursor: "pointer" }}
    onClick={async () => {
      setSelectedExam(exam); // ✅ Show popup
      await fetchQuestionsByExam(exam.exam_id); // ✅ Fetch questions
    }}
  />
</td>


        {/* PRINT COLUMN */}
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

              {/* <div className="popup-body">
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
                          <FaEdit
                            className="action-icon edit"
                            onClick={() => handleEdit(q)}
                          />
                          <FaTrash
                            className="action-icon delete"
                            onClick={() =>
                              handleDelete(q.question_id)
                            }
                          />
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

                      {openIndex === index && (
                        <div className="options-box">
                          {[...q.options]
                            .sort(
                              (a, b) =>
                                a.option_number -
                                b.option_number
                            )
                            .map((opt) => (
                              <div
                                key={opt.option_number}
                                className={
                                  opt.option_number ===
                                  q.correct_option
                                    ? "correct-option"
                                    : ""
                                }
                              >
                                {String.fromCharCode(
                                  64 + opt.option_number
                                )}
                                . {opt.option_text}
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
                    navigate(
                      `/add-question/${selectedExam.exam_id}`
                    )
                  }
                >
                  + Add Question
                </button>
              </div> */}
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
            {/* Edit question */}
            <FaEdit
              className="action-icon edit"
              onClick={() => handleEdit(q)}
            />

            {/* DELETE question */}
           <FaTrash
  className="action-icon delete"
  onClick={() => handleDelete(q)}
/>


            {/* Expand / Collapse */}
            {openIndex === index ? (
              <FaChevronUp onClick={() => setOpenIndex(null)} />
            ) : (
              <FaChevronDown onClick={() => setOpenIndex(index)} />
            )}
          </div>
        </div>

        {/* Options list */}
        {openIndex === index && (
          <div className="options-box">
            {[...q.options]
              .sort((a, b) => a.option_number - b.option_number)
              .map((opt) => (
                <div
                  key={opt.option_number}
                  className={opt.option_number === q.correct_option ? "correct-option" : ""}
                >
                  {String.fromCharCode(64 + opt.option_number)}. {opt.option_text}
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
    onClick={() => navigate(`/add-question/${selectedExam.exam_id}`)}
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