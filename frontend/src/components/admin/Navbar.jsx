import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // ✅ import your axios instance
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const [adminName, setAdminName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  // ✅ Fetch admin info from backend using cookie
  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await api.get("/api/auth/admin/me"); // cookie auto included
        setAdminName(res.data.admin.full_name);
      } catch (error) {
        console.log("Not authenticated", error);
        navigate("/login/admin"); // redirect if token invalid
      }
    };

    fetchAdmin();
  }, [navigate]);

  // ✅ Logout
  const handleLogout = async () => {
    try {
      await api.post("/api/auth/admin/logout"); // cookie auto included
      navigate("/login/admin");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // ✅ Get initials
  const getInitials = (name) => {
    if (!name) return "A";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="page-title">Admin Dashboard</span>
      </div>

      <div className="nav-right">
        <input type="text" placeholder="Search..." className="search" />

        <div className="profile-wrapper">
          <div
            className="avatar"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {getInitials(adminName)}
          </div>

          <span className="name">{adminName}</span>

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