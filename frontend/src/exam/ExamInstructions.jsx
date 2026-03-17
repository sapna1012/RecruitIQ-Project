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

  const [totalQuestions, setTotalQuestions] = useState(0);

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

  // ⭐ FETCH QUESTIONS COUNT
  const qRes = await api.get(`/questions/${examId}`);
  setTotalQuestions(qRes.data.length);
}else {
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
              <strong>{totalQuestions}</strong>
            </div>
          </div>

          <div className="ei-detail-box">
            <span>🎯</span>
            <div>
              <p>Passing Score</p>
              <strong>{exam.passing_score || "40"}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* INSTRUCTIONS */}
      <div className="ei-card">
        <h3>General Instructions</h3>
        <ul className="ei-instructions">
          <li>✔ This is a computer based test consisting of multiple-choice questions.</li>
          <li>✔  The total duration of the examination is <b>{exam.duration} minutes</b>.
      The timer will start once you click on <b>Start Exam</b></li>
         
          <li>✔ Each question carries equal marks. There is no negative marking unless
      specified.</li>
          <li>✔ You can navigate between questions using the question palette displayed
      on the right side of the screen.</li>
          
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