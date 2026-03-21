import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/axios";
import Swal from "sweetalert2";
import "./StudentDashboard.css";
import {
  FileText,
  TrendingUp,
  Calendar,
  Award,
  ClipboardList,
  Briefcase,
  GraduationCap,
} from "lucide-react";

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [exams, setExams] = useState([]);
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  /* ===== FETCH STUDENT & EXAMS ===== */
  /* ===== INITIAL FETCH ===== */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get("/api/auth/student/me");
        const studentInfo = data.student;
        setStudent(studentInfo);

        const { data: examsData } = await api.get(
          `/api/students/${studentInfo.student_id}/exams`,
        );

        const uniqueExams = [
          ...new Map(examsData.map((e) => [e.exam_id, e])).values(),
        ];

        setExams(uniqueExams);
      } catch (err) {
        console.error(err);
        const msg =
          err.response?.data?.message || "Session expired or invalid access";
        Swal.fire("Error", msg, "error");
        navigate("/login/student");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  /* ===== POLLING ===== */
  useEffect(() => {
    if (!student) return;

    const interval = setInterval(async () => {
      try {
        const { data } = await api.get(
          `/api/students/${student.student_id}/exams`,
        );

        const uniqueExams = [
          ...new Map(data.map((e) => [e.exam_id, e])).values(),
        ];

        setExams(uniqueExams);
      } catch (e) {
        console.log("Polling error");
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [student]);

  /* ===== LIVE CLOCK ===== */
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);
  /* ===== DETERMINE EXAM STATUS ===== */
  const getStatus = (exam) => {
    const start = exam.start_time
      ? new Date(exam.start_time.replace(" ", "T"))
      : null;

    const end = exam.end_time
      ? new Date(exam.end_time.replace(" ", "T"))
      : null;
    // console.log("Exam Row:", exam);
    //   console.log("Now:", now);
    // console.log("Start:", start);
    // console.log("End:", end);

    // const lateMinutes = exam.late_entry_minutes || 0;
    const lateMinutes = 0;
    const lateEnd = start
      ? new Date(start.getTime() + lateMinutes * 60000)
      : null;

    const attempted = exam.attempt_status === "submitted";
    const inProgress = exam.attempt_status === "started";

    let status = "";
    let message = "";
    let canStart = false;
    let buttonText = "Locked";
    let countdown = "";

    /* ===== COMPLETED ===== */
    if (attempted) {
      return {
        status: "Completed",
        message: "You have already completed this exam",
        canStart: false,
        buttonText: "View Result",
        countdown,
      };
    }

    /* ===== RESUME ===== */
    if (inProgress && now < end) {
      return {
        status: "Resume",
        message: "You can resume your ongoing attempt",
        canStart: true,
        buttonText: "Resume Exam",
        countdown,
      };
    }

    /* ===== NOT STARTED ===== */
    if (start && now < start) {
      const diff = start - now;
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      countdown = `${m}m ${s}s`;

      return {
        status: "Not Started",
        message: `Exam will start in ${countdown}`,
        canStart: false,
        buttonText: "Locked",
        countdown,
      };
    }

    /* ===== LIVE ===== */
    if (start && now >= start && now <= end) {
      if (lateMinutes > 0 && now <= lateEnd) {
        return {
          status: "Live",
          message: "Exam is live. You can start now.",
          canStart: true,
          buttonText: "Start Exam",
          countdown,
        };
      }

      if (lateMinutes > 0 && now > lateEnd) {
        return {
          status: "Late Entry Closed",
          message: "Late entry time is over",
          canStart: false,
          buttonText: "Locked",
          countdown,
        };
      }

      return {
        status: "Live",
        message: "Exam is live",
        canStart: true,
        buttonText: "Start Exam",
        countdown,
      };
    }

    /* ===== MISSED ===== */
    if (end && now > end && !attempted) {
      return {
        status: "Missed",
        message: "You missed this exam",
        canStart: false,
        buttonText: "Missed",
        countdown,
      };
    }

    return {
      status: "Locked",
      message: "Exam not available",
      canStart: false,
      buttonText: "Locked",
      countdown,
    };
  };
  if (loading) return <p>Loading...</p>;

  return (
    <div className="main-content">
      <div className="dashboard">
        {/* Welcome */}
        <div className="welcome-card">
          <div>
            <h2>Welcome back, {student?.name || "Student"}!</h2>
            <p>You have {exams.length} upcoming exams.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="stats">
          <Stat
            icon={<FileText />}
            value={exams.length}
            label="Assigned Exams"
          />
          <Stat icon={<TrendingUp />} value="--" label="Average Score" />
          <Stat icon={<Calendar />} value="--" label="Interviews Done" />
          <Stat icon={<Award />} value="--" label="Certificates" />
        </div>

        {/* Main Grid */}
        <div className="main-grid">
          {/* Exams */}
          <div className="card">
            <h3 className="card-title">
              <ClipboardList size={18} /> Exams
            </h3>

            <h4 className="section-title">Upcoming Exams</h4>

            {exams.length === 0 && (
              <p className="muted">No exams assigned yet</p>
            )}

            {exams.map((exam) => {
              const { status, message, canStart, buttonText } = getStatus(exam);

              return (
                <div key={exam.exam_id} className="exam-item">
                  <div className="exam-left">
                    <div className="exam-title">{exam.title}</div>

                    <div className="exam-meta">
                      Duration : {exam.duration} mins
                    </div>

                    <div
                      className={`exam-status ${status.replace(" ", "-").toLowerCase()}`}
                    >
                      {status}
                    </div>

                    <div className="exam-message">{message}</div>
                  </div>

                  <button
                    className={`exam-btn ${canStart ? "active" : "disabled"}`}
                    disabled={!canStart}
                    onClick={() =>
                      navigate(`/exam/instructions/${exam.exam_id}`)
                    }
                  >
                    {buttonText}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Internship */}
          <div className="card">
            <h3 className="card-title">
              <Briefcase size={18} /> Current Internship
            </h3>
            <p className="internship-role">Frontend Developer Intern</p>
            <p className="internship-company">TechCorp Inc.</p>
          </div>

          {/* Certificates */}
          <div className="card">
            <h3 className="card-title">
              <GraduationCap size={18} /> My Certificates
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Reusable Component ---------- */
function Stat({ icon, value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
