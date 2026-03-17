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

import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./ExamResult.css";

export default function ExamResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const resultData = location.state;

  // If page refreshed and state lost → redirect
  useEffect(() => {
    if (!resultData) {
      navigate("/StudentDashboard");
    }
  }, [resultData, navigate]);

  if (!resultData) return null;

  const {
    totalQuestions = 0,
    correct = 0,
    wrong = 0,
    percentage = 0,
    score = 0,
    totalMarks = 0,
  } = resultData;

  const passingScore = 40;
  const passed = percentage >= passingScore;

  return (
    <div className="result-wrapper">
      {/* PASS / FAIL ICON */}
      <div className={`status-icon ${passed ? "pass" : "fail"}`}>
        {passed ? "✓" : "✕"}
      </div>

      <h1>Exam Completed</h1>

      <p className="subtitle">
        {passed
          ? "Congratulations! You have passed the exam"
          : "Unfortunately, you did not meet the passing criteria"}
      </p>

      {/* SCORE CARD */}
      <div className="score-card">
        {/* HEADER */}
        <div className="score-header">
          <span className="score">{percentage}%</span>

          <span className={`badge ${passed ? "pass" : "fail"}`}>
            {passed ? "Qualified" : "Not Qualified"}
          </span>
        </div>

        {/* PROGRESS BAR */}
        <div className="progress-bar">
          <div
            className={`progress-fill ${passed ? "pass" : "fail"}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* MARKS */}
        <div className="marks">
          <h3>
            Score : {score} / {totalMarks}
          </h3>
        </div>

        {/* STATS */}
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
            <h2>{wrong}</h2>
          </div>
        </div>
      </div>

      {/* BUTTON */}
      <button
        className="back-btn"
        onClick={() => navigate("/StudentDashboard")}
      >
        Back to Home
      </button>
    </div>
  );
}