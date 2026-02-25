import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios"; // centralized axios

import "./AdminDashboard.css";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ... your static data (examData, applicantTrend, stats, etc.)
// Sample Data
const examData = [
  { day: "Mon", pass: 45, fail: 12 },
  { day: "Tue", pass: 52, fail: 8 },
  { day: "Wed", pass: 38, fail: 15 },
  { day: "Thu", pass: 61, fail: 9 },
  { day: "Fri", pass: 55, fail: 11 },
];

const applicantTrend = [
  { month: "Jan", value: 180 },
  { month: "Feb", value: 220 },
  { month: "Mar", value: 195 },
  { month: "Apr", value: 280 },
  { month: "May", value: 320 },
  { month: "Jun", value: 360 },
];

const stats = [
  {
    icon: "👥",
    title: "Total Applicants",
    value: "2,847",
    trend: "+12%",
    trendType: "up",
    color: "blue",
  },
  {
    icon: "📈",
    title: "Average Score",
    value: "76.4%",
    trend: "+3.2%",
    trendType: "up",
    color: "green",
  },
  {
    icon: "✅",
    title: "Conversion Rate",
    value: "18.5%",
    trend: "+1.8%",
    trendType: "up",
    color: "teal",
  },
  {
    icon: "⏱",
    title: "Avg. Hiring Time",
    value: "12 days",
    trend: "-2 days",
    trendType: "down",
    color: "orange",
  },
];

const topCandidates = [
  { name: "Sarah Johnson", score: 94, avatar: "SJ", status: "interview" },
  { name: "Michael Chen", score: 91, avatar: "MC", status: "shortlisted" },
  { name: "Emily Davis", score: 89, avatar: "ED", status: "interview" },
  { name: "James Wilson", score: 87, avatar: "JW", status: "shortlisted" },
];

const interviewsToday = [
  {
    name: "Sarah Johnson",
    time: "10:00 AM",
    with: "David Kim",
    type: "Technical",
  },
  { name: "Michael Chen", time: "2:00 PM", with: "Anna Smith", type: "HR" },
  {
    name: "Emily Davis",
    time: "4:30 PM",
    with: "John Brown",
    type: "Technical",
  },
];

export default function MainContent() {
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const res = await api.get("/api/auth/admin/me"); // ✅ centralized axios, cookies included
        if (!res.data?.admin) {
          console.log(res.data);
          navigate("/login/admin");
        }
      } catch (error) {
        navigate("/login/admin");
      }
    };

    verifyAdmin();
  }, [navigate]);

  return (
    <div className="main-content">
      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className={`icon ${stat.color}`}>{stat.icon}</div>
            <div className="stat-info">
              <h2>{stat.value}</h2>
              <p>{stat.title}</p>
            </div>
            <span className={`trend ${stat.trendType}`}>{stat.trend}</span>
          </div>
        ))}
      </div>

      {/* Dashboard Main */}
      <div className="dashboard-main">
        {/* Charts */}
        <div className="charts">
          {/* Exam Performance */}
          <div className="card">
            <h3>Exam Performance This Week</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={examData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="pass" fill="#16a34a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="fail" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Applicant Trend */}
          <div className="card">
            <h3>Applicant Trend</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart
                data={applicantTrend}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="bottom-grid">
          {/* Top Candidates */}
          <div className="card">
            <div className="card-header">
              <h3>Top Candidates</h3>
              <span className="link">View All</span>
            </div>
            <ul className="list">
              {topCandidates.map((c) => (
                <li key={c.name}>
                  <span className="avatar">{c.avatar}</span>
                  <div>
                    <strong>{c.name}</strong>
                    <p>Score: {c.score}%</p>
                  </div>
                  <span
                    className={`badge ${c.status === "interview" ? "blue" : "green"}`}
                  >
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Today's Interviews */}
          <div className="card">
            <div className="card-header">
              <h3>Today's Interviews</h3>
              <span className="link">View All</span>
            </div>
            {interviewsToday.map((interview) => (
              <div className="interview" key={interview.name}>
                <strong>{interview.name}</strong>
                <p>
                  {interview.time} · with {interview.with}
                </p>
                <span className="pill">{interview.type}</span>
              </div>
            ))}
          </div>

          {/* AI Insights */}
          <div className="card">
            <div className="card-header">
              <h3>
                AI Insights <span className="beta">Beta</span>
              </h3>
            </div>
            <div className="alert info">
              📈 Candidate pool quality improved by 15% this month
            </div>
            <div className="alert warning">
              ⚠️ 3 interviews need rescheduling due to conflicts
            </div>
            <div className="alert success">
              ✅ Recommended: Expedite offer for Sarah Johnson (94% match)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}