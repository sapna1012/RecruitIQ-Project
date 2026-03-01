import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import api from "../api/axios"; // centralized axios instance
import "./ExamStart.css";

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

  const timerRef = useRef(null);

  /* ===== FETCH STUDENT & EXAM & QUESTIONS ===== */
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1️⃣ Get logged-in student
        const studentRes = await api.get("/api/auth/student/me");
        const studentData = studentRes.data.student || studentRes.data;
        setStudent(studentData);

        // 2️⃣ Fetch exam info
        const examRes = await api.get("/exams");
        setExam(examRes.data);

        // 3️⃣ Fetch questions
        const questionsRes = await api.get(`/questions/${examId}`);
        setQuestions(questionsRes.data || []);

        const foundExam = examRes.data.find(
          (e) => e.exam_id === parseInt(examId),
        );

        if (!foundExam) {
          alert("Exam not found");
          navigate("/");
          return;
        }

        setExam(foundExam);

        // now use the correct duration
        setTimeLeft((foundExam.duration || 60) * 60);

        // // 4️⃣ Initialize timer
        // setTimeLeft((examRes.data.duration || 60) * 60);
      } catch (err) {
        console.error("Error fetching exam or student:", err);
        alert("Failed to load exam. Please try again.");
        navigate("/"); // redirect to home/dashboard
      }
    };

    fetchData();
  }, [examId, navigate]);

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

  /* ===== FULLSCREEN ON START ===== */
  useEffect(() => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) elem.requestFullscreen();
    return () => {
      if (document.fullscreenElement) document.exitFullscreen();
    };
  }, []);

  const handleAnswer = (qid, opt) => setAnswers((a) => ({ ...a, [qid]: opt }));

  const clearResponse = (qid) =>
    setAnswers((a) => {
      const copy = { ...a };
      delete copy[qid];
      return copy;
    });

  const toggleMark = (qid) => setMarked((m) => ({ ...m, [qid]: !m[qid] }));

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
      2,
      "0",
    )}`;

  const handleSubmit = async () => {
  try {
  const formattedAnswers = Object.entries(answers).map(
  ([question_id, selected_option_id]) => ({
    question_id: parseInt(question_id),
    selected_option_id: selected_option_id,
  })
);

    const response = await api.post("/api/students/submit", {
      exam_id: parseInt(examId),
      answers: formattedAnswers,
    });

    const resultData = response.data;

    navigate(`/exam-result/${examId}`, {
      state: resultData,
    });

  } catch (error) {
    console.error("Submit failed:", error);
    alert("Failed to submit exam");
  }
};

  const q = questions[currentIndex];

  if (!student) return <p>Loading student info...</p>;
  if (!exam) return <p>Loading exam info...</p>;

  return (
    <div className="exam-wrapper">
      {/* ================= HEADER ================= */}
      <div className="exam-top">
        <div>
          <h3>{exam.title}</h3>
          <p className="student-info">
            Candidate: <b>{student.full_name}</b> | Domain:{" "}
            <b>{student.domain_name}</b>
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
  <label key={o.option_id} className="option">
    <input
      type="radio"
      checked={answers[q.question_id] === o.option_id}
      onChange={() =>
        handleAnswer(q.question_id, o.option_id)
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