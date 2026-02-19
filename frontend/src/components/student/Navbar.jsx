import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";
export default function Navbar() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [showDropdown, setShowDropdown] = useState(false);

  const firstName = user?.full_name?.split(" ")[0] || "";

  const getInitials = (name) => {
    if (!name) return "A";
    return name[0].toUpperCase();
  };

 const handleLogout = async () => {
  try {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    setUser(null); // clear context
    navigate("/");
  } catch (error) {
    console.error("Logout failed:", error);
  }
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
            {getInitials(firstName)}
          </div>

          <span className="name">{firstName}</span>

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
