import { useState } from "react";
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
  FaBars,
  FaTimes
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const menu = [
    { name: "Overview", icon: <FaHome />, path: "/AdminDashboard" },
    { name: "Exams", icon: <FaClipboardList />, path: "/exams" },
    { name: "Candidates", icon: <FaUsers />, path: "/candidates" },
    { name: "Interviews", icon: <FaCalendarCheck />, path: "/interviews" },
    { name: "Analytics", icon: <FaChartLine />, path: "/analytics" },
    { name: "Internships", icon: <FaBriefcase />, path: "/internships" },
    { name: "Certificates", icon: <FaCertificate />, path: "/certificates" },
    { name: "Settings", icon: <FaCog />, path: "/settings" },
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* HEADER */}
      <div className="sidebar-header">
        <div className="logo-container">
          <img
            src="images/recuritlogo.png"
            alt="RecruitIQ Logo"
            className="logo-img"
          />

          {!collapsed && (
            <h1 className="logo-text">
              Recruit<span className="logo-iq">IQ</span>
            </h1>
          )}
        </div>

       

        <button
  className="collapse-btn"
  onClick={() => setCollapsed(!collapsed)}
>
  {collapsed ? <FaBars /> : <FaTimes />}
</button>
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
            {!collapsed && <span className="menu-text">{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* USER */}
      <div className="user-card">
        <div className="avatar">JD</div>
        {!collapsed && (
          <div>
            <p className="user-name">John Doe</p>
          </div>
        )}
      </div>
    </aside>
  );
}
