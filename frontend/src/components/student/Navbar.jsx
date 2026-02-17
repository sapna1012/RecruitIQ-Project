import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();

  const [adminName, setAdminName] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  // ✅ Load admin name from localStorage
  useEffect(() => {
    const admin = JSON.parse(localStorage.getItem("admin"));
    if (admin && admin.full_name) {
      setAdminName(admin.full_name);
    }
  }, []);

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("token");
    navigate("/");
  };

  // ✅ Get initials from name
  const getInitials = (name) => {
    if (!name) return "A";
    const words = name.split(" ");
    return words.map((w) => w[0]).join("").toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="nav-left">
        <span className="page-title">Student Dashboard</span>
      </div>

      <div className="nav-right">
        <input
          type="text"
          placeholder="Search..."
          className="search"
        />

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
