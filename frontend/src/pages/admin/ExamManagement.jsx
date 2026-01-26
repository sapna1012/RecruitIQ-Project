
import { useNavigate } from "react-router-dom";
import "./ExamManagement.css";
import {
  FaSearch,
  FaFileAlt,
  FaCalendarAlt,
  FaCheckCircle,
  FaUserGraduate,
} from "react-icons/fa"; // Import icons

const stats = [
  { label: "Total Exams", value: 4, icon: <FaFileAlt /> },
  { label: "Scheduled", value: 2, icon: <FaCalendarAlt /> },
  { label: "Completed", value: 1, icon: <FaCheckCircle /> },
  { label: "Total Students", value: 135, icon: <FaUserGraduate /> },
];

const exams = [
  {
    title: "React.js Advanced Concepts",
    description:
      "Comprehensive assessment covering advanced React patterns, hooks, and performance optimization",
    duration: "60 min",
    questions: 50,
    passing: "80%",
    scheduled: "Jan 22, 2026 10:00 AM",
    students: 45,
  },
  {
    title: "Data Structures & Algorithms",
    description:
      "In-depth evaluation of DSA concepts including trees, graphs, and dynamic programming",
    duration: "90 min",
    questions: 40,
    passing: "75%",
    scheduled: "Jan 25, 2026 2:00 PM",
    students: 38,
  },
  {
    title: "Python Programming Basics",
    description: "Fundamental Python concepts and practical problem-solving",
    duration: "60 min",
    questions: 45,
    passing: "80%",
    scheduled: "Jan 15, 2026",
    students: 52,
  },
  {
    title: "Full Stack Development Assessment",
    description:
      "Comprehensive test covering frontend, backend, and database concepts",
    duration: "120 min",
    questions: 60,
    passing: "85%",
    scheduled: "Not scheduled",
    students: 0,
  },
];

export default function App() {
    const navigate = useNavigate(); 
  return (
    <div className="page">
      <div className="dashboard">
        {/* Header */}
        <div className="header">
          <div>
            <h1>Exam Management</h1>
          </div>
          <div className="us">John Doe</div>
        </div>

        {/* Stats */}
        <div className="stats">
          {stats.map((item) => (
            <div className="stat-card" key={item.label}>
              <div className="stat-icon">{item.icon}</div>
              <p className="stat-label">{item.label}</p>
              <h2>{item.value}</h2>
            </div>
          ))}
        </div>

        {/* Exams */}
        <div className="card">
          <div className="card-header">
            <h3>All Exams</h3>
            <button
              className="primary-btn"
              onClick={() => navigate("/create-exam")}
            >
              + Create New Exam
            </button>
          </div>

          {/* Search Bar with Icon */}
          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input className="search-sub" placeholder="Search exams..." />
          </div>

          <table>
            <thead>
              <tr>
                <th>Exam Title</th>
                <th>Duration</th>
                <th>Questions</th>
                <th>Passing %</th>
                <th>Scheduled</th>
                <th>Students</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.title}>
                  <td>
                    <strong>{exam.title}</strong>
                    <p className="muted">{exam.description}</p>
                  </td>
                  <td>{exam.duration}</td>
                  <td>{exam.questions}</td>
                  <td>{exam.passing}</td>
                  <td>{exam.scheduled}</td>
                  <td>{exam.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
