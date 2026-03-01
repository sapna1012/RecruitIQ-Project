// import { useLocation, useNavigate } from "react-router-dom";
// import "./ExamResult.css";

// export default function ExamResult() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   // data coming after exam submit
//   const {
//     totalQuestions = 0,
//     correct = 0,
//     incorrect = 0,
//     passingScore = 40,
//   } = location.state || {};

//   const percentage = totalQuestions
//     ? Math.round((correct / totalQuestions) * 100)
//     : 0;

//   const passed = percentage >= passingScore;

//   return (
//     <div className="result-wrapper">
//       {/* STATUS ICON */}
//       <div className={`status-icon ${passed ? "pass" : "fail"}`}>
//         {passed ? "✓" : "✕"}
//       </div>

//       <h1>Exam Completed</h1>
//       <p className="subtitle">
//         {passed
//           ? "Congratulations! You have passed the exam"
//           : "Unfortunately, you didn't meet the passing criteria"}
//       </p>

//       {/* SCORE CARD */}
//       <div className="score-card">
//         <div className="score-header">
//           <span className="score">{percentage}%</span>
//           <span className={`badge ${passed ? "pass" : "fail"}`}>
//             {passed ? "Qualified" : "Not Qualified"}
//           </span>
//         </div>

//         {/* PROGRESS BAR */}
//         <div className="progress-bar">
//           <div
//             className={`progress-fill ${passed ? "pass" : "fail"}`}
//             style={{ width: `${percentage}%` }}
//           />
//         </div>

//         {/* STATS */}
//         <div className="stats-result">
//           <div className="stat-box">
//             <p>Total Questions</p>
//             <h2>{totalQuestions}</h2>
//           </div>

//           <div className="stat-box correct">
//             <p>Correct</p>
//             <h2>{correct}</h2>
//           </div>

//           <div className="stat-box incorrect">
//             <p>Incorrect</p>
//             <h2>{incorrect}</h2>
//           </div>
//         </div>
//       </div>

//       {/* ACTION */}
//       <button
//         className="back-btn"
//         onClick={() => navigate("/StudentDashboard")}
//       >
//         Back to Home
//       </button>
//     </div>
//   );
// }

import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";
import "./ExamResult.css";

export default function ExamResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId } = useParams();

  const [result, setResult] = useState({
    totalQuestions: 0,
    correct: 0,
    incorrect: 0,
    passingScore: 40,
  });

  // 1️⃣ If coming from submit → use state
  useEffect(() => {
    if (location.state) {
      setResult(location.state);
    } else {
      // 2️⃣ If page refreshed → fetch result from backend
      fetchResult();
    }
  }, []);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/api/students/result/${examId}`);
      setResult(res.data);
    } catch (error) {
      console.error("Failed to fetch result", error);
    }
  };

  const { totalQuestions, correct, incorrect, passingScore } = result;

  const percentage = totalQuestions
    ? Math.round((correct / totalQuestions) * 100)
    : 0;

  const passed = percentage >= passingScore;

  return (
    <div className="result-wrapper">
      <div className={`status-icon ${passed ? "pass" : "fail"}`}>
        {passed ? "✓" : "✕"}
      </div>

      <h1>Exam Completed</h1>
      <p className="subtitle">
        {passed
          ? "Congratulations! You have passed the exam"
          : "Unfortunately, you didn't meet the passing criteria"}
      </p>

      <div className="score-card">
        <div className="score-header">
          <span className="score">{percentage}%</span>
          <span className={`badge ${passed ? "pass" : "fail"}`}>
            {passed ? "Qualified" : "Not Qualified"}
          </span>
        </div>

        <div className="progress-bar">
          <div
            className={`progress-fill ${passed ? "pass" : "fail"}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="stats-result">
          <div className="stat-box">
            <p>Total Questions</p>
            <h2>{totalQuestions}</h2>
          </div>

          <div className="stat-box correct">
            <p>Correct</p>
            <h2>{correct}</h2>
          </div>

          <div className="stat-box incorrect">
            <p>Incorrect</p>
            <h2>{incorrect}</h2>
          </div>
        </div>
      </div>

      <button
        className="back-btn"
        onClick={() => navigate("/StudentDashboard")}
      >
        Back to Home
      </button>
    </div>
  );
}      