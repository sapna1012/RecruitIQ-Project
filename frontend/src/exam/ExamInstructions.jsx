import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import "./ExamInstructions.css";

export default function ExamInstructions() {

  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(0);

  /* ⭐ Fetch Exam Details */
  useEffect(() => {

    const fetchExam = async () => {

      try {

        const res = await api.get(`/exams/${examId}`);
        setExam(res.data);

        const qres = await api.get(`/questions/${examId}`);
        setTotalQuestions(qres.data.length);

      } catch (err) {

        Swal.fire("Error","Exam not found","error");
        navigate("/StudentDashboard");

      } finally {
        setLoading(false);
      }

    };

    fetchExam();

  }, [examId]);

  /* ⭐ START EXAM (Create Attempt Here Only) */
  const startExam = async () => {

    try {

      setStarting(true);

      const studentRes = await api.get("/api/auth/student/me");

      const res = await api.post("/exams/start-exam", {
        student_id: studentRes.data.student.student_id,
        exam_id: examId
      });

      // ⭐ Fullscreen only inside click (browser safe)
      document.documentElement.requestFullscreen();

      navigate(`/exam/start/${examId}?attempt=${res.data.attempt_id}`);

    } catch (err) {

      Swal.fire(
        "Error",
        err.response?.data?.message || "Cannot start exam",
        "error"
      );

    } finally {
      setStarting(false);
    }

  };

  if (loading) return <p>Loading exam details...</p>;
  if (!exam) return <p>Invalid Exam Access</p>;

  return (

    <div className="ei-wrapper">

      <h1 className="ei-title">{exam.title}</h1>

      {/* EXAM DETAILS */}
      <div className="ei-card">
        <h3>Exam Details</h3>

        <div className="ei-details">

          <div className="ei-detail-box">
            <span>⏱</span>
            <div>
              <p>Duration</p>
              <strong>{exam.duration} Minutes</strong>
            </div>
          </div>

          <div className="ei-detail-box">
            <span>📘</span>
            <div>
              <p>Total Questions</p>
              <strong>{totalQuestions}</strong>
            </div>
          </div>

          <div className="ei-detail-box">
            <span>🎯</span>
            <div>
              <p>Passing Score</p>
              <strong>{exam.passing_score || 40}%</strong>
            </div>
          </div>

        </div>
      </div>

      {/* INSTRUCTIONS */}
      <div className="ei-card">
        <h3>General Instructions</h3>

        <ul className="ei-instructions">
          <li>✔ This is a computer based test consisting of MCQs.</li>
          <li>✔ Timer starts after clicking Start Exam.</li>
          <li>✔ Fullscreen mode is compulsory.</li>
          <li>✔ Do not refresh / close browser.</li>
          <li>✔ Tab switching may auto submit exam.</li>
          <li>✔ Exam auto submits when time ends.</li>
        </ul>
      </div>

      {/* CONFIRM */}
      <div className="ei-confirm">
        <label>
          <input
            type="checkbox"
            checked={checked}
            onChange={() => setChecked(!checked)}
          />
          I have read all instructions carefully
        </label>
      </div>

      {/* ACTIONS */}
      <div className="ei-actions">

        <button
          className="ei-btn ei-cancel"
          onClick={() => navigate("/StudentDashboard")}
        >
          Cancel
        </button>

        <button
          className="ei-btn ei-start"
          disabled={!checked || starting}
          onClick={startExam}
        >
          {starting ? "Starting..." : "Start Exam"}
        </button>

      </div>

    </div>

  );
}