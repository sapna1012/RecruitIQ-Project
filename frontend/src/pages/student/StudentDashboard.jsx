
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./StudentDashboard.css";
import {
  FileText,
  TrendingUp,
  Calendar,
  Award,
  ClipboardList,
  Briefcase,
  GraduationCap
} from "lucide-react";

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
 useEffect(() => {
  const fetchStudentData = async () => {
    try {
      const resStudent = await fetch(
        "http://localhost:5000/api/auth/me",
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!resStudent.ok) {
        navigate("/login/student");
        return;
      }

      const studentData = await resStudent.json();
      setStudent(studentData);

      const resExams = await fetch(
        `http://localhost:5000/api/students/${studentData.id}/exams`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const examsData = await resExams.json();
      setExams(examsData);

    } catch (err) {
      console.error(err);
      navigate("/login/student");
    }
  };

  fetchStudentData();
}, [navigate]);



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
        {/* Exams Card */}
        <div className="card">
          <h3 className="card-title">
            <ClipboardList size={18} /> Exams
          </h3>

          <h4 className="section-title">Upcoming Exams</h4>

          {exams.length == 0 && <p className="muted">No exams assigned yet</p>}

          {exams.map(exam => (
            <div key={exam.exam_id} className="exam-item">
              <div>
                <div className="exam-title">{exam.title}</div>
                <div className="exam-meta">{exam.duration} mins</div>
              </div>
<button
                className="exam-btn"
                onClick={() => navigate(`/exam/instructions/${exam.exam_id}`, { state: { exam } })}
              >
                Start Exam
              </button>
            
            </div>
          ))}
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

/* ---------- Reusable Components ---------- */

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
