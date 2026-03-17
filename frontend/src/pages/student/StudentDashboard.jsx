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
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get("/api/auth/student/me");
        const studentInfo = data.student;
        setStudent(studentInfo);

        const { data: examsData } = await api.get(
          `/api/students/${studentInfo.student_id}/exams`
        );

        // Deduplicate exams by exam_id
        const uniqueExams = [
          ...new Map(examsData.map((e) => [e.exam_id, e])).values(),
        ];

        setExams(uniqueExams);
      } catch (err) {
        console.error(err);
        navigate("/login/student");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  /* ===== LIVE CLOCK ===== */
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  /* ===== DETERMINE EXAM STATUS ===== */
  const getStatus = (exam) => {
  let status = "Upcoming";
  let canStart = false;
  let countdown = "";

  // Determine attempted from backend status
  const attempted = exam.status === "Completed" || exam.status === "Attempted";

  if (attempted) {
    return { status: "Completed", canStart: false, countdown, attempted };
  }

  const start = exam.start_time ? new Date(exam.start_time) : null;
  const end = exam.end_time ? new Date(exam.end_time) : null;
  const lateMinutes = exam.late_entry_minutes || 0;
  const lateEnd = start ? new Date(start.getTime() + lateMinutes * 60000) : null;

  if (start && now < start) {
    const diff = start - now;
    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    countdown = `${m}m ${s}s`;
    return { status: "Upcoming", canStart: false, countdown, attempted };
  }

  if (start && now >= start) {
    if (lateMinutes > 0 && now <= lateEnd) {
      status = "Live";
      canStart = true;
    } else if (lateMinutes === 0 && (!end || now <= end)) {
      status = "Live";
      canStart = true;
    } else {
      status = "Closed";
      canStart = false;
    }
    return { status, canStart, countdown, attempted };
  }

  if (end && now > end) {
    status = "Closed";
    canStart = false;
  }

  if (!start) {
    status = "Live";
    canStart = true;
  }

  return { status, canStart, countdown, attempted };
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
          <Stat icon={<FileText />} value={exams.length} label="Assigned Exams" />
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

            {exams.length === 0 && <p className="muted">No exams assigned yet</p>}

            {exams.map((exam) => {
  const { status, canStart, countdown, attempted } = getStatus(exam);

  return (
    <div key={exam.exam_id} className="exam-item">
      <div>
        <div className="exam-title">{exam.title}</div>
        <div className="exam-meta">{exam.duration} mins</div>
        <div className={`exam-status ${status.toLowerCase()}`}>
          {status}
          {status === "Upcoming" && <span> — starts in {countdown}</span>}
        </div>
      </div>

      <button
        className="exam-btn"
        disabled={!canStart}
        onClick={() => {
          if (!canStart) {
            Swal.fire({
              icon: "info",
              title: "Exam Locked",
              text: "You cannot start this exam now",
            });
            return;
          }
          navigate(`/exam/instructions/${exam.exam_id}`);
        }}
      >
        {attempted ? "Completed" : canStart ? "Start Exam" : "Locked"}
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