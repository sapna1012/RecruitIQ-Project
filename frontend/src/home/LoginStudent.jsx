import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css"; // reuse same CSS

function LoginStudent() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const res = await fetch("http://localhost:5000/api/auth/student/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();

    if (!res.ok) return alert(data.message || "Login failed");

    // Store only tokens
    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);

    navigate("/StudentDashboard"); // redirect after login
  } catch (err) {
    console.error(err);
  }
};



  return (
    <div className="register-page">
      <div className="register-card">

        {/* LEFT IMAGE SIDE */}
        <div className="card-left">
          <h3>Navigating your next step!</h3>
          <img src="/public/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM SIDE */}
        <div className="card-right">
          <h2>Login to Recruit IQ</h2>
          <p className="subtitles">Continue your internship journey</p>

         
          <form onSubmit={handleSubmit}>

            <div className="input-group">
              <input
                type="email"
                name="email"
                required
                onChange={handleChange}
              />
              <label>Email Address</label>
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                required
                onChange={handleChange}
              />
              <label>Password</label>
            </div>

            <button type="submit" className="register-btn" >
              Login
            </button>

            {/* REGISTER LINK */}
            <p className="login-text">
              Not registered yet?{" "}
              <span
                className="login-link"
                onClick={() => navigate("/register/student")}
              >
                Register
              </span>
            </p>

          </form>
         
        </div>

      </div>
    </div>
  );
}

export default LoginStudent;

