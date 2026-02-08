import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ExamInstructions.css";

function ExamInstructions() {
  const [checked, setChecked] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="exam-wrapper">
      <h1 className="exam-titles">React.js Advanced Concepts</h1>
      <p className="exam-subtitle">
        Please read the instructions carefully before starting
      </p>

      {/* EXAM DETAILS */}
      <div className="card">
        <h3>Exam Details</h3>
        <div className="exam-details">
          <div className="detail-box">
            <span>⏱</span>
            <div>
              <p>Duration</p>
              <strong>60 Minutes</strong>
            </div>
          </div>

          <div className="detail-box">
            <span>📘</span>
            <div>
              <p>Total Questions</p>
              <strong>50 Questions</strong>
            </div>
          </div>

          <div className="detail-box">
            <span>🎯</span>
            <div>
              <p>Passing Score</p>
              <strong>80%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* GENERAL INSTRUCTIONS */}
      <div className="card">
        <h3>General Instructions</h3>
        <ul className="instructions">
          <li>✔ The exam consists of 50 multiple-choice questions</li>
          <li>✔ You have 60 minutes to complete the exam</li>
          <li>✔ Each question carries equal marks</li>
          <li>✔ You can navigate between questions</li>
          <li>✔ Use “Flag” to mark questions for review</li>
          <li>✔ Answers can be changed before submission</li>
          <li>✔ Exam auto-submits when time runs out</li>
          <li>✔ Minimum 80% required to qualify</li>
        </ul>
      </div>

      {/* WARNINGS */}
      <div className="warning-box">
        <h3>⚠ Important Rules & Warnings</h3>
        <ul>
          <li>Do not switch tabs or minimize the browser</li>
          <li>Webcam may be monitored for proctoring</li>
          <li>No copying, screenshots, or screen sharing</li>
          <li>Ensure stable internet connection</li>
        </ul>
      </div>

      {/* CONFIRMATION */}
      <div className="confirm-box">
        <label>
          <input
            type="checkbox"
            checked={checked}
            onChange={() => setChecked(!checked)}
          />
          I have read and understood all instructions
        </label>
      </div>

      {/* ACTION BUTTONS */}
      <div className="exam-actions">
        <button className="btn cancel" onClick={() => navigate("/")}>
          Cancel
        </button>
        <button
          className="btn start"
          disabled={!checked}
          onClick={() => navigate("/exam/start")}
        >
          Start Exam
        </button>
      </div>
    </div>
  );
}

export default ExamInstructions;
