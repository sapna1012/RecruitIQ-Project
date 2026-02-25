import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // ✅ import your axios instance
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  // ✅ Fetch student info from backend using cookie (auto sent)
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await api.get("/api/auth/student/me"); // no withCredentials needed

        setStudentName(res.data.student.full_name);
      } catch (error) {
        console.log("Not authenticated", error);
        navigate("/login/student");
      }
    };

    fetchStudent();
  }, [navigate]);

  // ✅ Logout
  const handleLogout = async () => {
    try {
      await api.post("/api/auth/student/logout"); // cookie auto included
      navigate("/login/student");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // ✅ Get initials
  const getInitials = (name) => {
    if (!name) return "S";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="page-title">Student Dashboard</span>
      </div>

      <div className="nav-right">
        <input type="text" placeholder="Search..." className="search" />

        <div className="profile-wrapper">
          <div
            className="avatar"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {getInitials(studentName)}
          </div>

          <span className="name">{studentName}</span>

          {showDropdown && (
            <div className="dropdown">
              <button onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}