import { useEffect, useState } from "react";
import "./ExamStart.css";

function Exam() {
  const questions = [
    {
      question: "What is the virtual DOM in React?",
      options: [
        "A copy of the real DOM kept in memory",
        "A database",
        "A CSS framework",
        "A routing tool",
      ],
    },
    {
      question: "Which hook is used for state?",
      options: ["useFetch", "useData", "useState", "useEffect"],
    },
    {
      question: "React is mainly used for?",
      options: ["Backend", "Styling", "UI", "Database"],
    },
    {
      question: "JSX stands for?",
      options: [
        "Java Syntax XML",
        "JavaScript XML",
        "JSON XML",
        "Java UI XML",
      ],
    },
    {
      question: "Which company created React?",
      options: ["Google", "Facebook", "Microsoft", "Amazon"],
    },
  ];

  const TOTAL_TIME = 60 * 1; // 1 minute (change to 60*60 for 60 mins)

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [submitted, setSubmitted] = useState(false);

  // TIMER
  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // DISABLE RIGHT CLICK
  useEffect(() => {
    const disableRightClick = (e) => e.preventDefault();
    document.addEventListener("contextmenu", disableRightClick);
    return () =>
      document.removeEventListener("contextmenu", disableRightClick);
  }, []);

  // TAB SWITCH DETECTION
  useEffect(() => {
    const handleBlur = () => {
      alert("Tab switching detected! Exam auto-submitted.");
      handleSubmit();
    };
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, []);

  const handleSubmit = () => {
    if (!submitted) {
      setSubmitted(true);
      alert("Exam submitted successfully!");
      console.log("Answers:", answers);
    }
  };

  const formatTime = () => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  if (submitted) {
    return (
      <div className="submitted-screen">
        <h2>Exam Submitted ✅</h2>
        <p>Thank you for completing the assessment.</p>
      </div>
    );
  }

  return (
    <div className="exam-page">
      {/* HEADER */}
      <header className="exam-header">
        <h2>React.js Advanced Concepts</h2>
        <div className="timer">⏱ {formatTime()}</div>
      </header>

      <div className="exam-body">
        {/* QUESTION CARD */}
        <div className="question-card">
          <h3>Question {current + 1}</h3>
          <p>{questions[current].question}</p>

          {questions[current].options.map((opt, i) => (
            <label key={i} className="option">
              <input
                type="radio"
                name="option"
                checked={answers[current] === i}
                onChange={() =>
                  setAnswers({ ...answers, [current]: i })
                }
              />
              {opt}
            </label>
          ))}

          <div className="nav-buttons">
            <button
              disabled={current === 0}
              onClick={() => setCurrent(current - 1)}
            >
              Previous
            </button>

            {current === questions.length - 1 ? (
              <button className="submit-btn" onClick={handleSubmit}>
                Submit Exam
              </button>
            ) : (
              <button onClick={() => setCurrent(current + 1)}>
                Next
              </button>
            )}
          </div>
        </div>

        {/* QUESTION PALETTE */}
        <div className="palette">
          <h4>Questions</h4>
          {questions.map((_, i) => (
            <button
              key={i}
              className={answers[i] !== undefined ? "answered" : ""}
              onClick={() => setCurrent(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Exam;
