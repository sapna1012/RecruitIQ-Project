import "./Sidebar.css";
import { FaHome, FaClipboardList, FaUsers, FaCalendarCheck, FaChartLine, FaBriefcase, FaCertificate, FaCog } from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
 const menu = [
    { name: "Overview", icon: <FaHome />, path: "/" },
    { name: "Exams", icon: <FaClipboardList />, path: "/exams" },
    { name: "Candidates", icon: <FaUsers />, path: "/candidates" },
    { name: "Interviews", icon: <FaCalendarCheck />, path: "/interviews" },
    { name: "Analytics", icon: <FaChartLine />, path: "/analytics" },
    { name: "Internships", icon: <FaBriefcase />, path: "/internships" },
    { name: "Certificates", icon: <FaCertificate />, path: "/certificates" },
    { name: "Settings", icon: <FaCog />, path: "/settings" },
  ];

  return (
    <aside className="sidebar">
      <h1 className="logo">RecruitIQ</h1>

        <nav className="menu">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <span className="icon">{item.icon}</span>
            <span className="menu-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>
     

      <div className="user">
        John Doe <br />
        <span>Admin</span>
      </div>
    </aside>
  );
}
