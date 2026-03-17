import React from "react";
import { useNavigate } from "react-router-dom";
import { FaUserShield, FaComments, FaGraduationCap } from "react-icons/fa";
import "./RegisterRole.css";

function RegisterRole() {
  const navigate = useNavigate();

  const roles = [
    {
      title: "Admin",
      subtitle: "HR & Recruitment Managers",
      description:
        "Control the entire hiring pipeline, manage exams, view analytics, and make data-driven decisions.",
      link: "/login/admin",
      icon: <FaUserShield />,
      iconColor: "#6C63FF",
      features: [
        "HR Analytics Dashboard",
        "Candidate Management",
        "Exam Configuration",
      ],
    },
    {
      title: "Interviewer",
      subtitle: "Technical & HR Interviewers",
      description:
        "Conduct interviews, provide structured feedback, and collaborate for evaluation.",
      link: "/login/interviewer",
      icon: <FaComments />,
      iconColor: "#1ABC9C",
      features: [
        "Interview Schedule",
        "Feedback & Scoring",
        "AI Evaluation Hints",
      ],
    },
    {
      title: "Student",
      subtitle: "Interns & Candidates",
      description:
        "Take exams, track application progress, attend interviews, and manage your internship journey.",
      link: "/login/student",
      icon: <FaGraduationCap />,
      iconColor: "#00D4FF",
      features: ["Exam Dashboard", "Application Tracker", "Certificate Access"],
    },
  ];

  return (
    <div className="rr-page">
      <h2 className="rr-title">Select Your Role</h2>
      <div className="rr-cards">
        {roles.map((role) => (
          <div
            key={role.title}
            className="rr-card"
            onClick={() => navigate(role.link)}
          >
            <div className="rr-icon" style={{ color: role.iconColor }}>
              {role.icon}
            </div>
            <h3 className="rr-card-title">{role.title}</h3>
            <h5 className="rr-card-subtitle">{role.subtitle}</h5>
            <p className="rr-card-desc">{role.description}</p>
            <ul className="rr-card-features">
              {role.features.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
            <button className="rr-button">Explore {role.title} →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RegisterRole;