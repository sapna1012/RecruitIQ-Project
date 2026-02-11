 import "./Sidebar.css";
import {
  FaHome,
  FaClipboardList,
  FaUsers,
  FaCalendarCheck,
  FaChartLine,
  FaBriefcase,
  FaCertificate,
  FaCog,
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const menu = [
    { name: "Overview", icon: <FaHome />, path: "/" },
    { name: "My Exams", icon: <FaClipboardList />, path: "/student-exam" },
    { name: "Interviews", icon: <FaCalendarCheck />, path: "/interviews" },
    { name: "Internships", icon: <FaBriefcase />, path: "/internships" },
    { name: "Certificates", icon: <FaCertificate />, path: "/certificates" },
    { name: "Settings", icon: <FaCog />, path: "/settings" },
  ];

  return (
    <aside className="sidebar">
      {/* HEADER */}
      <div className="sidebar-header">
        <div className="logo-container">
          <img
            src="images/recuritlogo.png"
            alt="RecruitIQ Logo"
            className="logo-img"
          />

          <h1 className="logo-text">
            Recruit<span className="logo-iq">IQ</span>
          </h1>
        </div>

        <div className="logo-divider"></div>
      </div>

      {/* MENU */}
      <nav className="menu">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
          >
            <span className="icon">{item.icon}</span>
            <span className="menu-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* USER */}
      <div className="user-card">
        <div className="avatar">JD</div>
        <div>
          <p className="user-name">John Doe</p>
        </div>
      </div>
    </aside>
  );
}
