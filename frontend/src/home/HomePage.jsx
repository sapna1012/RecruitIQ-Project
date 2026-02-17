import { useNavigate } from "react-router-dom";
import "./HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="homepage">
      {/* NAVBAR */}
      <header className="homepage-navbar">
        <div className="homepage-nav-container">
          <div className="homepage-logo">
             <img
            src="images/recuritlogo.png"
            alt="RecruitIQ Logo"
            className="logo-img"
          />
            RecruitIQ
          </div>

          <nav className="homepage-nav-links">
            <a href="#">Home</a>
            <a href="#">Features</a>
            <a href="#">How It Works</a>
            <a href="#">Carrer</a>
            <a href="#">Analytics</a>
            <a href="#">Contact</a>
          </nav>

          <div className="homepage-nav-actions">
            <div className="homepage-nav-actions">
              <button
                className="homepage-login-btn"
                onClick={() => navigate("/register")}
              >
                Register
              </button>

              <button
                className="homepage-btn primary"
                onClick={() => navigate("/register")}
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* BACKGROUND */}
      <div className="homepage-floating-bg">
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="dot"></span>
        <span className="blob blob-1"></span>
        <span className="blob blob-2"></span>
      </div>

      {/* HERO */}
      <section className="homepage-hero">
        <div className="homepage-hero-content">
          {/* LEFT */}
          <div className="homepage-hero-left">
            <div className="homepage-badge">🤖 AI-Powered Recruitment</div>

            <h1>
              Smart Internship Hiring <br />
              <span>Powered by AI</span>
            </h1>

            <p>
              Automate exams, interviews, evaluations, and tracking from one
              intelligent platform.
            </p>

            <div className="homepage-buttons">
              <button className="homepage-btn primary">Get Started →</button>
             
               <button
                className="homepage-btn secondary"
                onClick={() => navigate("/register")}
              >
                ▶ Apply as Intern
              </button>
            </div>

            <div className="homepage-stats">
              <div>
                <h3>10K+</h3>
                <span>Students Guided</span>
              </div>
              <div>
                <h3>500+</h3>
                <span>Companies Onboarded</span>
              </div>
              <div>
                <h3>28+</h3>
                <span>Colleges Connected</span>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="homepage-hero-right">
            <div className="homepage-card main">
              <h4>Learn. Grow. Lead.</h4>

              <div className="homepage-card-grid">
                <div className="homepage-mini-card">
                  <strong>AI powered skill Assesment</strong>
                  {/* <span>Applied</span> */}
                </div>
                <div className="homepage-mini-card">
                  <strong>Personalized Career Guidance </strong>
                  {/* <span>Shortlisted</span> */}
                </div>
                <div className="homepage-mini-card">
                  <strong>Smart Hiring & Placement Support-</strong>
                  {/* <span>Hired</span> */}
                </div>
              </div>
            </div>

            <div className="homepage-card float top">🏆 New Hire – John</div>
            <div className="homepage-card float left">📊 Avg Score: 78%</div>
            {/* <div className="homepage-card float right">👥 12 Interviews Today</div> */}
          </div>
        </div>
      </section>
    </div>
  );
}
