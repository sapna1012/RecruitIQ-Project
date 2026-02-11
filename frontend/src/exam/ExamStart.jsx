// import { useParams, useLocation, useNavigate } from "react-router-dom";
// import { useEffect, useState, useRef } from "react";
// import axios from "axios";
// import "./ExamStart.css";

// export default function ExamStart() {
//   const { examId } = useParams();
//   const navigate = useNavigate();
//   const location = useLocation();

//   const exam = location.state?.exam; // exam object from previous page
//   const [questions, setQuestions] = useState([]);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [answers, setAnswers] = useState({});
//   const [marked, setMarked] = useState({});
//   const [timeLeft, setTimeLeft] = useState(0); // in seconds
//   const timerRef = useRef();

//   // Fetch exam questions
//   useEffect(() => {
//     axios
//       .get(`http://localhost:5000/questions/${examId}`)
//       .then(res => {
//         setQuestions(res.data || []);
//         if (res.data?.length) setTimeLeft((exam?.duration || 60) * 60); // duration from exam
//       })
//       .catch(err => console.error("Failed to load questions:", err));
//   }, [examId, exam?.duration]);

//   // Countdown timer
//   useEffect(() => {
//     if (!timeLeft) return;

//     timerRef.current = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev <= 1) {
//           clearInterval(timerRef.current);
//           alert("Time's up! Submitting your exam.");
//           handleSubmit();
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);

//     return () => clearInterval(timerRef.current);
//   }, [timeLeft]);

//   const handleAnswer = (questionId, optionNumber) => {
//     setAnswers(prev => ({ ...prev, [questionId]: optionNumber }));
//   };

//   const toggleMark = questionId => {
//     setMarked(prev => ({ ...prev, [questionId]: !prev[questionId] }));
//   };

//   const handleSubmit = () => {
//     console.log("Submitting answers:", answers);
//     // TODO: submit API call
//     alert("Exam submitted!");
//     navigate("/dashboard");
//   };

//   const currentQuestion = questions[currentIndex];

//   const formatTime = seconds => {
//     const m = Math.floor(seconds / 60).toString().padStart(2, "0");
//     const s = (seconds % 60).toString().padStart(2, "0");
//     return `${m}:${s}`;
//   };

//   return (
//     <div className="exam-container">
//       {/* Left: Questions */}
//       <div className="exam-left">
//         <div className="exam-header">
//           <h2>Exam: {exam?.title || "Exam"}</h2>
//           <div className="exam-info">
//             <span>⏱ {exam?.duration || 60} mins</span>
//             <span>📘 {exam?.total_questions || questions.length} Questions</span>
//             <span>🎯 {exam?.passing_score || 0}% Passing</span>
//           </div>
//           <div className="timer">Time Left: {formatTime(timeLeft)}</div>
//         </div>

//         {currentQuestion ? (
//           <div className="question-card">
//             <div className="question-text">
//               {currentIndex + 1}. {currentQuestion.question_text}
//             </div>

//             <div className="options">
//               {currentQuestion.options.map(opt => (
//                 <label key={opt.option_number} className="option">
//                   <input
//                     type="radio"
//                     name={`q${currentQuestion.question_id}`}
//                     value={opt.option_number}
//                     checked={answers[currentQuestion.question_id] === opt.option_number}
//                     onChange={() => handleAnswer(currentQuestion.question_id, opt.option_number)}
//                   />
//                   {opt.option_text}
//                 </label>
//               ))}
//             </div>

//             <div className="question-actions">
//               <button
//                 onClick={() => setCurrentIndex(prev => Math.max(prev - 1, 0))}
//                 disabled={currentIndex === 0}
//               >
//                 Previous
//               </button>
//               <button onClick={() => toggleMark(currentQuestion.question_id)}>
//                 {marked[currentQuestion.question_id] ? "Unmark" : "Mark for Review"}
//               </button>
//               <button
//                 onClick={() => setCurrentIndex(prev => Math.min(prev + 1, questions.length - 1))}
//                 disabled={currentIndex === questions.length - 1}
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         ) : (
//           <p>Loading questions...</p>
//         )}

//         <button className="submit-btn" onClick={handleSubmit}>
//           Submit Exam
//         </button>
//       </div>

//       {/* Right: Review Panel */}
//       <div className="exam-right">
//         <h3>Question Review</h3>
//         <div className="review-list">
//           {questions.map((q, idx) => (
//             <div
//               key={q.question_id}
//               className={`review-item ${
//                 answers[q.question_id] ? "answered" : ""
//               } ${marked[q.question_id] ? "marked" : ""} ${
//                 idx === currentIndex ? "current" : ""
//               }`}
//               onClick={() => setCurrentIndex(idx)}
//             >
//               {idx + 1}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./ExamStart.css";

export default function ExamStart() {
  const { examId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const exam = location.state?.exam;

  const student = JSON.parse(localStorage.getItem("student"));

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [visited, setVisited] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);

  const timerRef = useRef(null);

  const handleSubmit = () => {
  const correctCount = Object.keys(answers).length;

  navigate("/exam-result", {
    state: {
      totalQuestions: questions.length,
      correct: correctCount,
      incorrect: questions.length - correctCount,
      passingScore: exam?.passing_score || 40,
    },
  });
};


  /* ===== FULL SCREEN ON START ===== */
  useEffect(() => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) elem.requestFullscreen();
    return () => {
      if (document.fullscreenElement) document.exitFullscreen();
    };
  }, []);

  /* ===== FETCH QUESTIONS ===== */
  useEffect(() => {
    axios.get(`http://localhost:5000/questions/${examId}`).then((res) => {
      setQuestions(res.data || []);
      setTimeLeft((exam?.duration || 60) * 60);
    });
  }, [examId, exam?.duration]);

  /* ===== TIMER ===== */
  useEffect(() => {
    if (!timeLeft) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  /* ===== VISITED ===== */
  useEffect(() => {
    if (questions[currentIndex]) {
      setVisited((v) => ({
        ...v,
        [questions[currentIndex].question_id]: true,
      }));
    }
  }, [currentIndex, questions]);

  const handleAnswer = (qid, opt) =>
    setAnswers((a) => ({ ...a, [qid]: opt }));

  const clearResponse = (qid) =>
    setAnswers((a) => {
      const copy = { ...a };
      delete copy[qid];
      return copy;
    });

  const toggleMark = (qid) =>
    setMarked((m) => ({ ...m, [qid]: !m[qid] }));

  

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
      s % 60
    ).padStart(2, "0")}`;

  const q = questions[currentIndex];

  return (
    <div className="exam-wrapper">
      {/* ================= HEADER ================= */}
      <div className="exam-top">
        <div>
          <h3>{exam?.title}</h3>
          <p className="student-info">
            Candidate: <b>{student?.name}</b> | Domain:{" "}
            <b>{student?.domain_name}</b>
          </p>
        </div>

        <div className="top-right">
          <div className="timer">⏱ {formatTime(timeLeft)}</div>
          <button
            className="fullscreen-btn"
            onClick={() => document.documentElement.requestFullscreen()}
          >
            ⛶
          </button>
        </div>
      </div>

      {/* ================= BODY ================= */}
      <div className="exam-body">
        {/* ===== LEFT : QUESTION AREA ===== */}
        <div className="exam-left">
          {q && (
            <>
              <div className="question-box">
                <b>Q.{currentIndex + 1}</b> {q.question_text}
              </div>

              <div className="options">
                {q.options.map((o) => (
                  <label key={o.option_number} className="option">
                    <input
                      type="radio"
                      checked={answers[q.question_id] === o.option_number}
                      onChange={() =>
                        handleAnswer(q.question_id, o.option_number)
                      }
                    />
                    {o.option_text}
                  </label>
                ))}
              </div>

              <div className="bottom-bar">
                <button
                  className="review-btn"
                  onClick={() => {
                    toggleMark(q.question_id);
                    setCurrentIndex((i) =>
                      Math.min(i + 1, questions.length - 1)
                    );
                  }}
                >
                  Mark for Review & Next
                </button>

                <button
                  className="clear-btn"
                  onClick={() => clearResponse(q.question_id)}
                >
                  Clear Response
                </button>

                <button
                  className="save-btn"
                  onClick={() =>
                    setCurrentIndex((i) =>
                      Math.min(i + 1, questions.length - 1)
                    )
                  }
                >
                  Save & Next
                </button>
              </div>
            </>
          )}
        </div>

        {/* ===== RIGHT : REVIEW SIDEBAR ===== */}
        <div className="exam-right">
         <div className="legend-strip">
  <div className="legend-item">
    <span className="legend-box answered"></span>
    <span>Answered</span>
  </div>

  <div className="legend-item">
    <span className="legend-box not-answered"></span>
    <span>Not Answered</span>
  </div>

  <div className="legend-item">
    <span className="legend-triangle marked"></span>
    <span>Marked</span>
  </div>

  <div className="legend-item">
    <span className="legend-box not-visited"></span>
    <span>Not Visited</span>
  </div>
</div>


          <div className="palette">
            {questions.map((x, i) => {
              const qid = x.question_id;
              let cls = "notvisit";
              if (visited[qid]) cls = "notans";
              if (answers[qid]) cls = "ans";
              if (marked[qid]) cls = "mark";
              if (i === currentIndex) cls += " current";

              return (
                <div
                  key={qid}
                  className={`palette-item ${cls}`}
                  onClick={() => setCurrentIndex(i)}
                >
                  {i + 1}
                </div>
              );
            })}
          </div>

          <button className="submit-test" onClick={handleSubmit}>
            SUBMIT TEST
          </button>
        </div>
      </div>
    </div>
  );
}
