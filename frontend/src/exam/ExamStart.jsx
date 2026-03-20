import { useParams, useNavigate ,useSearchParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { prism } from "react-syntax-highlighter/dist/esm/styles/prism";
import api from "../api/axios";
import "./ExamStart.css";
import Swal from "sweetalert2";
const BASE_URL = "http://localhost:5000";

export default function ExamStart() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [visited, setVisited] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [searchParams] = useSearchParams();
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [fullscreenExitCount, setFullscreenExitCount] = useState(0);

  const timerRef = useRef(null);
  const submittedRef = useRef(false);

  //Add a helper for option labels
  const formatOptionLabel = (num, type = "number") => {
    if (type === "alphabet") return String.fromCharCode(64 + num); // A,B,C,D
    if (type === "roman") {
      const romans = [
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
      return romans[num - 1] || num;
    }
    return num; // default number
  };

  /* ===== FETCH DATA ===== */
  useEffect(() => {
  const fetchData = async () => {
    try {
      // 1️⃣ Get attempt ID from query param
      const attempt_id = searchParams.get("attempt");
      console.log("Query param attempt_id:", attempt_id);

      if (!attempt_id) {
        console.warn("No attempt ID in URL");
        Swal.fire("Invalid Access", "Start exam from dashboard", "error");
        navigate("/StudentDashboard");
        return;
      }

      const attemptIdNum = Number(attempt_id);
      if (isNaN(attemptIdNum)) {
        console.warn("Attempt ID is not a number:", attempt_id);
        Swal.fire("Invalid Attempt", "Cannot start exam", "error");
        navigate("/StudentDashboard");
        return;
      }

      // 2️⃣ Fetch logged-in student
      const studentRes = await api.get("/api/auth/student/me");
      const currentStudent = studentRes.data.student;
      console.log("Logged-in student object:", currentStudent);

      setStudent(currentStudent);

      // 3️⃣ Fetch exam attempt
      const examRes = await api.get(`/exams/attempt/${attemptIdNum}`);
      console.log("Raw exam attempt API response:", examRes.data);

      // Handle backend returning either `exam` or raw attempt object
      const examData = examRes.data.exam ?? examRes.data;

      console.log("Processed examData:", examData);

      if (!examData) {
        console.warn("No examData returned from backend");
        Swal.fire("Invalid Exam Access", "Attempt not found", "error");
        navigate("/StudentDashboard");
        return;
      }

      // 4️⃣ Permission check
     const attemptStudentId = examData.student_id ?? examData.user_id;
console.log("Attempt belongs to student ID:", attemptStudentId);
console.log("Logged-in student ID:", currentStudent.student_id);

if (!attemptStudentId) {
  Swal.fire("Invalid Exam Access", "Attempt has no student assigned", "error");
  navigate("/StudentDashboard");
  return;
}

if (attemptStudentId !== currentStudent.student_id) {
  console.warn("Permission check failed");
  Swal.fire("Permissions check failed", "You cannot access this attempt", "error");
  navigate("/StudentDashboard");
  return;
}

      // 5️⃣ Set exam data and remaining time
      setExam(examData);
      const startedAt = new Date(examData.started_at);
const durationMinutes = examData.duration_minutes ?? 20;
const now = new Date();

const remainingTime = Math.max(
  0,
  durationMinutes * 60 - Math.floor((now - startedAt) / 1000)
);

setTimeLeft(remainingTime);
      

      // 6️⃣ Fetch questions
      // const questionsRes = await api.get(`/exams/${attemptIdNum}/questions`);
      // console.log("Questions API response:", questionsRes.data);
      // setQuestions(questionsRes.data);

      // Fetch questions using the exam ID, not attempt ID
if (!examData.exam_id) {
  Swal.fire("Invalid Exam Data", "Exam ID missing", "error");
  navigate("/StudentDashboard");
  return;
}

const questionsRes = await api.get(`/questions/${examData.exam_id}`);

console.log("Questions API response:", questionsRes.data);
setQuestions(questionsRes.data);
    } catch (err) {
      console.error("Error fetching exam data:", err);
      Swal.fire("Invalid Exam Access", err.response?.data?.message || "Error", "error");
      navigate("/StudentDashboard");
    }
  };

  fetchData();
}, [searchParams, navigate, examId]);

// useEffect(() => {
//   const fetchExamData = async () => {
//     try {
//       // 1️⃣ Get attempt ID from URL query param
//       const attemptId = searchParams.get("attempt");
//       if (!attemptId) {
//         Swal.fire("Invalid Access", "Start exam from dashboard", "error");
//         navigate("/StudentDashboard");
//         return;
//       }

//       const attemptIdNum = Number(attemptId);
//       if (isNaN(attemptIdNum)) {
//         Swal.fire("Invalid Attempt", "Cannot start exam", "error");
//         navigate("/StudentDashboard");
//         return;
//       }

//       // 2️⃣ Fetch current student
//       const studentRes = await api.get("/api/auth/student/me");
//       const currentStudent = studentRes.data.student;
//       setStudent(currentStudent);

//       // 3️⃣ Fetch exam attempt
//       const examRes = await api.get(`/exams/attempt/${attemptIdNum}`);
//       const attemptData = examRes.data.exam ?? examRes.data;
//       console.log("Fetched attemptData:", attemptData);

//       if (!attemptData) {
//         Swal.fire("Invalid Exam Access", "Attempt not found", "error");
//         navigate("/StudentDashboard");
//         return;
//       }

//       // 4️⃣ Permission check
//       const attemptStudentId = attemptData.student_id ?? attemptData.user_id;
//       if (attemptStudentId !== currentStudent.student_id) {
//         Swal.fire(
//           "Permission Denied",
//           "You cannot access this attempt",
//           "error"
//         );
//         navigate("/StudentDashboard");
//         return;
//       }
// //       if (Number(attemptStudentId) !== Number(currentStudent.student_id)) {
// //   Swal.fire("Permissions check failed", "You cannot access this attempt", "error");
// //   navigate("/StudentDashboard");
// //   return;
// // }
// console.log("now:", new Date());
// console.log("started_at:", new Date(examData.started_at));
// console.log("duration:", examData.duration_minutes);

//       setExam(attemptData);

//       // 5️⃣ Calculate remaining time
//       const durationMinutes =
//         attemptData.duration_minutes ?? attemptData.durationMinutes ?? 20;

//       const startedAt = new Date(
//         attemptData.started_at ?? attemptData.start_time ?? Date.now()
//       );

//       const now = new Date();
//       const remainingTime = Math.max(
//         0,
//         durationMinutes * 60 - Math.floor((now - startedAt) / 1000)
//       );

//       console.log("Remaining time (seconds):", remainingTime);
//       setTimeLeft(remainingTime);

//       // 6️⃣ Fetch questions using exam ID
//       const examId = attemptData.exam_id ?? attemptData.id;
//       if (!examId) {
//         Swal.fire("Invalid Exam Data", "Exam ID missing", "error");
//         navigate("/StudentDashboard");
//         return;
//       }

//       const questionsRes = await api.get(`/questions/${examId}`);
//       console.log("Questions:", questionsRes.data);
//       setQuestions(questionsRes.data);
//     } catch (err) {
//       console.error("Error fetching exam data:", err);
//       Swal.fire(
//         "Error",
//         err.response?.data?.message || "Cannot fetch exam",
//         "error"
//       );
//       navigate("/StudentDashboard");
//     }
//   };

//   fetchExamData();
// }, [searchParams, navigate]);

//   const [isBlocked, setIsBlocked] = useState(false);

//   const forceFullscreen = () => {
//     const el = document.documentElement;

//     if (el.requestFullscreen) {
//       el.requestFullscreen();
//     } else if (el.webkitRequestFullscreen) {
//       el.webkitRequestFullscreen();
//     } else if (el.msRequestFullscreen) {
//       el.msRequestFullscreen();
//     }
//   };

//   useEffect(() => {
//     forceFullscreen();
//   }, []);

//   /* ===== TIMER ===== */
// useEffect(() => {
//   if (timeLeft <= 0) return;

//   timerRef.current = setInterval(() => {
//     setTimeLeft((t) => {
//       if (t <= 1) {
//         clearInterval(timerRef.current);
//         handleSubmit(true); // auto-submit when timer ends
//         return 0;
//       }
//       return t - 1;
//     });
//   }, 1000);

//   return () => clearInterval(timerRef.current);
// }, [timeLeft]);

  /* ===== VISITED ===== */
  useEffect(() => {
    if (questions[currentIndex]) {
      setVisited((v) => ({
        ...v,
        [questions[currentIndex].question_id]: true,
      }));
    }
  }, [currentIndex, questions]);

  const handleAnswer = (qid, opt) => {
    setAnswers((a) => ({ ...a, [qid]: opt }));
  };

  const clearResponse = (qid) => {
    setAnswers((a) => {
      const copy = { ...a };
      delete copy[qid];
      return copy;
    });
  };

  const toggleMark = (qid) => {
    setMarked((m) => ({ ...m, [qid]: !m[qid] }));
  };

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
      2,
      "0",
    )}`;

  //Make handleSubmit AUTO mode support
  const handleSubmit = async (auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    clearInterval(timerRef.current); // ⭐ stop timer

    if (!auto) {
      const result = await Swal.fire({
        title: "Submit Exam?",
        text: "Are you sure you want to submit the test?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes Submit",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#27ae60",
      });

      if (!result.isConfirmed) {
        submittedRef.current = false;
        return;
      }
    }

    // ⭐ SHOW LOADER (NO AWAIT)
    Swal.fire({
      title: "Submitting...",
      text: "Please wait",
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await api.post("/api/results/submit", {
        exam_id: exam?.exam_id,
        answers: answers,
      });

      Swal.close();

      await Swal.fire({
        title: "Submitted!",
        text: "Your exam submitted successfully",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

      navigate("/exam-result", { state: res.data });
    } catch (err) {
      Swal.close();

      await Swal.fire({
        title: "Auto Submitted",
        text: "Server error. Answers saved locally.",
        icon: "info",
      });

      navigate("/exam-result", {
        state: {
          totalQuestions: questions.length,
          attempted: Object.keys(answers).length,
          autoSubmitted: true,
        },
      });
    }
  };

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.hidden && !submittedRef.current) {
        const newCount = tabSwitchCount + 1;
        setTabSwitchCount(newCount);

        if (newCount === 1) {
          await Swal.fire({
            icon: "warning",
            title: "Warning 1",
            text: "Tab switching is not allowed",
            confirmButtonText: "OK",
            allowOutsideClick: false,
          });

          // ⭐ AFTER CLICK OK → FULLSCREEN
          forceFullscreen();
        } else if (newCount === 2) {
          await Swal.fire({
            icon: "warning",
            title: "Warning 2",
            text: "Next tab switch will submit exam",
            confirmButtonText: "OK",
            allowOutsideClick: false,
          });

          forceFullscreen();
        } else if (newCount >= 3) {
          await Swal.fire({
            icon: "error",
            title: "Auto Submitted",
            text: "Exam submitted due to tab switching",
          });

          handleSubmit(true);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [tabSwitchCount]);
  //FULLSCREEN COMPULSORY MODE
  useEffect(() => {
    const enterFullscreen = () => {
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen();
    };

    enterFullscreen();
  }, []);

  useEffect(() => {
    const fsHandler = async () => {
      if (!document.fullscreenElement && !submittedRef.current) {
        const count = fullscreenExitCount + 1;
        setFullscreenExitCount(count);

        if (count < 3) {
          await Swal.fire({
            icon: "warning",
            title: "Fullscreen Required",
            text: "You exited fullscreen. Click OK to continue exam.",
            confirmButtonText: "OK",
            allowOutsideClick: false,
            allowEscapeKey: false,
          });

          // ⭐ AFTER OK → FULLSCREEN AGAIN
          forceFullscreen();
        } else if (count > 2) {
          await Swal.fire({
            icon: "error",
            title: "Exam Submitted",
            text: "You exited fullscreen multiple times.",
          });

          handleSubmit(true);
        }
      }
    };

    document.addEventListener("fullscreenchange", fsHandler);

    return () => document.removeEventListener("fullscreenchange", fsHandler);
  }, [fullscreenExitCount]);
  //DISABLE RIGHT CLICK / COPY / SELECT
  useEffect(() => {
    const disable = (e) => e.preventDefault();

    document.addEventListener("contextmenu", disable);
    document.addEventListener("copy", disable);
    document.addEventListener("paste", disable);
    document.addEventListener("cut", disable);

    return () => {
      document.removeEventListener("contextmenu", disable);
      document.removeEventListener("copy", disable);
      document.removeEventListener("paste", disable);
      document.removeEventListener("cut", disable);
    };
  }, []);

  //REFRESH / BACK BUTTON AUTO SUBMIT

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      handleSubmit(true);
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  //INTERNET DISCONNECT AUTO SUBMIT

  useEffect(() => {
    const offline = () => {
      Swal.fire({
        icon: "error",
        title: "Internet Lost",
        text: "Exam auto submitted",
      });
      handleSubmit(true);
    };

    window.addEventListener("offline", offline);

    return () => window.removeEventListener("offline", offline);
  }, []);

  //WINDOW BLUR (Mouse leave window)
  useEffect(() => {
    const blur = () => {
      alert("⚠️ Window focus lost!");
    };

    window.addEventListener("blur", blur);

    return () => window.removeEventListener("blur", blur);
  }, []);

  //DEVTOOLS DETECTION (Super Advanced)
  useEffect(() => {
    const devtools = () => {
      if (
        window.outerWidth - window.innerWidth > 160 ||
        window.outerHeight - window.innerHeight > 160
      ) {
        alert("❌ DevTools detected. Exam submitted.");
        handleSubmit(true);
      }
    };

    const interval = setInterval(devtools, 2000);

    return () => clearInterval(interval);
  }, []);

  const q = questions[currentIndex];

  if (!student) return <p>Loading student...</p>;
  if (!exam) return <p>Loading exam...</p>;

  return (
    <div className="exam-wrapper">
      {/* HEADER */}
      <div className="exam-top">
        <div>
          <h3>{exam.title}</h3>
          <p>
            Candidate: <b>{student.full_name}</b>
          </p>
        </div>
       <div className="timer">⏱ {formatTime(timeLeft)}</div>
      </div>

      <div className="exam-body">
        {/* LEFT */}
        {/* LEFT */}
        <div className="exam-left">
          {q && (
            <>
              <div className="question-box">
                <b>Q.{currentIndex + 1}</b>

                {/* QUESTION TEXT */}
                {q.question_text &&
                  (q.question_text.includes("\n") ||
                  /{|}|;|console\.log|def |class |int |public /.test(
                    q.question_text,
                  ) ? (
                    <SyntaxHighlighter
                      language="javascript" // or dynamic based on question
                      style={prism}
                      showLineNumbers
                    >
                      {q.question_text}
                    </SyntaxHighlighter>
                  ) : (
                    <p>{q.question_text}</p> // simple one-line question
                  ))}

                {/* QUESTION IMAGE */}
                {q.question_image && (
                  <img
                    src={`${BASE_URL}/uploads/questions/${q.question_image}`}
                    alt="question"
                    className="question-img"
                  />
                )}

                {/* OPTIONS */}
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

                      {/* Option label with type */}
                      <span style={{ marginRight: "5px", fontWeight: "bold" }}>
                        {formatOptionLabel(o.option_number, exam.option_type)}.
                      </span>

                      {/* Option text */}
                      {o.option_text && <span>{o.option_text}</span>}

                      {/* Option image */}
                      {o.option_image && (
                        <img
                          src={`${BASE_URL}/uploads/options/${o.option_image}`}
                          alt="option"
                          className="option-img"
                        />
                      )}
                    </label>
                  ))}
                </div>
              </div>

              <div className="bottom-bar">
                <button
                  className={`review-btn ${marked[q.question_id] ? "active-mark" : ""}`}
                  onClick={() => {
                    toggleMark(q.question_id);
                    setCurrentIndex((i) =>
                      Math.min(i + 1, questions.length - 1),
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
                      Math.min(i + 1, questions.length - 1),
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
          {/* LEGEND */}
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
              <span>Marked for Review</span>
            </div>

            <div className="legend-item">
              <span className="legend-box not-visited"></span>
              <span>Not Visited</span>
            </div>
          </div>

          {/* PALETTE */}
          <div className="palette">
            {questions.map((x, i) => {
              const qid = x.question_id;

              const isVisited = visited[qid];
              const isAnswered = answers[qid];
              const isMarked = marked[qid];

              let cls = "notvisit";

              if (!isVisited) {
                cls = "notvisit";
              } else if (isMarked) {
                cls = "mark";
              } else if (isAnswered) {
                cls = "ans";
              } else {
                cls = "notans";
              }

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
