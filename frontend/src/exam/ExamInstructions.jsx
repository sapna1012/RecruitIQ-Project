import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios"; // ✅ import centralized axios
import "./ExamInstructions.css";

export default function ExamInstructions() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [checked, setChecked] = useState(false);
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        // 1️⃣ Get logged-in student from cookie (auto sent)
        const studentRes = await api.get("/api/auth/student/me");
        // const studentId = studentRes.data.student.student_id;
        const studentId = studentRes.data.student.student_id;
        console.log(studentRes.data);

        // 2️⃣ Get student's exams
        const examsRes = await api.get(`/api/students/${studentId}/exams`);
        //const examsRes = await api.get(`/api/students/exams`);
        console.log(examsRes);

        // 3️⃣ Find selected exam
        const foundExam = examsRes.data.find(
          (e) => e.exam_id === parseInt(examId),
        );

        if (foundExam) {
          setExam(foundExam);
        } else {
          setExam(null);
        }
      } catch (error) {
        console.error("Error fetching exam:", error);
        setExam(null);
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [examId]);

  if (loading) return <p>Loading exam details...</p>;
  if (!exam) return <p>Exam not found</p>;

  return (
    <div className="ei-wrapper">
      <h1 className="ei-title">{exam.title}</h1>
      <p className="ei-subtitle">
        Please read the instructions carefully before starting
      </p>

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
              <strong>{exam.total_questions || "N/A"}</strong>
            </div>
          </div>

          <div className="ei-detail-box">
            <span>🎯</span>
            <div>
              <p>Passing Score</p>
              <strong>{exam.passing_score || "N/A"}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* INSTRUCTIONS */}
      <div className="ei-card">
        <h3>General Instructions</h3>
        <ul className="ei-instructions">
          <li>✔ Multiple-choice questions</li>
          <li>✔ {exam.duration} minutes total time</li>
          <li>✔ Equal marks for each question</li>
          <li>✔ Navigation allowed</li>
          <li>✔ Mark questions for review</li>
          <li>✔ Auto submit on timeout</li>
          <li>✔ {exam.passing_score || 0}% required to pass</li>
        </ul>
      </div>

      {/* WARNINGS */}
      <div className="ei-warning">
        <h3>⚠ Important Rules</h3>
        <ul>
          <li>No tab switching</li>
          <li>No screenshots</li>
          <li>Stable internet required</li>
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
          I have read all instructions
        </label>
      </div>

      {/* ACTIONS */}
      <div className="ei-actions">
        <button className="ei-btn ei-cancel" onClick={() => navigate("/")}>
          Cancel
        </button>

        <button
          className="ei-btn ei-start"
          disabled={!checked}
          onClick={() => navigate(`/exam/start/${examId}`)}
        >
          Start Exam
        </button>
      </div>
    </div>
  );
}