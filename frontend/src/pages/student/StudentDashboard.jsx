// import { useNavigate } from "react-router-dom";
// import "./StudentDashboard.css";
// import {
//   FileText,
//   TrendingUp,
//   Calendar,
//   Award,
//   BookOpen,
//   ClipboardList,
//   CheckCircle,
//   Briefcase,
//   GraduationCap,
//   Download,
  
// } from "lucide-react";

// export default function StudentDashboard() {
//   const navigate = useNavigate();

//   return (
//     <div className="dashboard">
//       {/* Welcome */}
//       <div className="welcome-card">
//         <div>
//           <h2>Welcome back, John!</h2>
//           <p>You have 2 upcoming exams and 1 interview scheduled.</p>
//         </div>
//         <button
//   className="primary-btn"
//   onClick={() => navigate("/exam/instructions")}
// >
//   <BookOpen size={18} /> Start Practice Exam
// </button>

//       </div>

//       {/* Stats */}
//       <div className="stats">
//         <Stat icon={<FileText />} value="8" label="Exams Completed" />
//         <Stat icon={<TrendingUp />} value="82%" label="Average Score" />
//         <Stat icon={<Calendar />} value="3" label="Interviews Done" />
//         <Stat icon={<Award />} value="2" label="Certificates" />
//       </div>

//       {/* Main Grid */}
//       <div className="main-grid">
//         {/* Exams Card */}
//         <div className="card">
//           <h3 className="card-title">
//             <ClipboardList size={18} /> Exams
//           </h3>

//           <h4 className="section-title">Upcoming Exams</h4>

//           <Exam
//             title="Frontend Development Assessment"
//             company="TechCorp Inc."
//             meta="Tomorrow · 10:00 AM · 90 mins"
//           />
//           <Exam
//             title="JavaScript Proficiency Test"
//             company="StartupXYZ"
//             meta="Jan 25, 2024 · 2:00 PM · 60 mins"
//           />

//           <div className="divider" />

//           <h4 className="section-title">Recent Exams</h4>

//           {[
//             { name: "React Fundamentals", score: "85%" },
//             { name: "Data Structures", score: "78%" },
//             { name: "System Design Basics", score: "72%" },
//           ].map((item, i) => (
//             <div key={i} className="result-item">
//               <p className="result-name">{item.name}</p>
//               <div className="result-score-wrap">
//                 <span className="result-score">{item.score}</span>
//                 <span className="result-status">Passed</span>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Application Progress */}
//         <div className="card">
//           <div className="card-title">Application Progress</div>

//           <div className="progress-item">
//             <div className="progress-dot done"></div>
//             <div>
//               <div className="progress-label">Application Submitted</div>
//               <div className="progress-date">12 Jan 2025</div>
//             </div>
//           </div>

//           <div className="progress-item">
//             <div className="progress-dot done"></div>
//             <div>
//               <div className="progress-label">Resume Screening</div>
//               <div className="progress-date">15 Jan 2025</div>
//             </div>
//           </div>

//           <div className="progress-item">
//             <div className="progress-dot done"></div>
//             <div>
//               <div className="progress-label">Online Assessment</div>
//               <div className="progress-date">20 Jan 2025</div>
//             </div>
//           </div>

//           <div className="progress-item">
//             <div className="progress-dot active"></div>
//             <div>
//               <div className="progress-label">Technical Interview</div>
//               <div className="progress-date">Upcoming</div>
//             </div>
//           </div>

//           <div className="progress-item">
//             <div className="progress-dot active"></div>
//             <div>
//               <div className="progress-label">HR Interview</div>
//               <div className="progress-date">TBD</div>
//             </div>
//           </div>

//           <div className="progress-item">
//             <div className="progress-dot"></div>
//             <div>
//               <div className="progress-label">Offer Decision</div>
//               <div className="progress-date">TBD</div>
//             </div>
//           </div>
//         </div>

//         {/* Internship */}
//         <div className="card">
//           <h3 className="card-title">
//             <Briefcase size={18} /> Current Internship
//           </h3>

//           <p className="internship-role">Frontend Developer Intern</p>
//           <p className="internship-company">TechCorp Inc.</p>

//           <div className="internship-dates">
//             <span>Feb 1 – May 31, 2024</span>
//             <span className="progress-text">25% Complete</span>
//           </div>

//           <div className="progress-bar-wrapper">
//             <div className="progress-bar" style={{ width: "25%" }} />
//           </div>

//           <Progress status="done" label="Onboarding Complete" />
//           <Progress status="done" label="First Project Assigned" />
//           <Progress status="active" label="Mid-term Review" />
//           <Progress label="Final Project" />
//         </div>

//         {/* Certificates */}
//         <div className="card">
//           <h3 className="card-title">
//             <GraduationCap size={18} /> My Certificates
//           </h3>

//           {[
//             { title: "React Fundamentals", date: "Jan 15, 2024" },
//             { title: "JavaScript Mastery", date: "Dec 20, 2023" },
//           ].map((cert, i) => (
//             <div key={i} className="certificate-item">
//               <div className="certificate-left">
//                 <div className="certificate-icon">
//                   <GraduationCap size={18} />
//                 </div>

//                 <div>
//                   <p className="certificate-title">{cert.title}</p>
//                   <p className="certificate-date">Issued: {cert.date}</p>
//                 </div>
//               </div>

//               <div className="certificate-actions">
//                 <span className="certificate-status">Verified</span>
//                 <button className="download-btn">
//                   <Download size={16} />
//                 </button>
//               </div>
//             </div>
//           ))}

//           <button className="secondary-btn">View All Certificates</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ---------- Reusable Components ---------- */

// function Stat({ icon, value, label }) {
//   return (
//     <div className="stat-card">
//       <div className="stat-icon">{icon}</div>
//       <div>
//         <div className="stat-value">{value}</div>
//         <div className="stat-label">{label}</div>
//       </div>
//     </div>
//   );
// }

// function Exam({ title, company, meta }) {
//   return (
//     <div className="exam-item">
//       <div>
//         <div className="exam-title">{title}</div>
//         <div className="exam-company">{company}</div>
//         <div className="exam-meta">{meta}</div>
//       </div>
//       <button className="exam-btn">Start Exam</button>
//     </div>
//   );
// }

// function Progress({ status, label, date }) {
//   return (
//     <div className="progress-item">
//       <div className={`progress-dot ${status || ""}`} />
//       <div>
//         <div className="progress-label">{label}</div>
//         {date && <div className="progress-date">{date}</div>}
//       </div>
//     </div>
//   );
// }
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
      const token = localStorage.getItem("accessToken");
      if (!token) return navigate("/login/student");

      // Fetch student info
      const resStudent = await fetch("http://localhost:5000/api/students/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!resStudent.ok) throw new Error("Failed to fetch student data");
      const studentData = await resStudent.json();
      setStudent(studentData);

      // Fetch exams for this student
      const resExams = await fetch(
        `http://localhost:5000/api/students/${studentData.student_id}/exams`
      );
      const examsData = await resExams.json();
      setExams(examsData);
    } catch (err) {
      console.error(err);
    }
  };

  fetchStudentData();
}, [navigate]);



  return (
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
