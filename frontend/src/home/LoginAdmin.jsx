import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import "./Register.css";

function LoginAdmin() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
const { setUser } = useAuth();
 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch("http://localhost:5000/api/auth/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ✅ IMPORTANT (sends & receives cookies)
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Login failed");
      return;
    }
setUser(data.user);
   
    // Cookies are automatically stored by browser

    navigate("/AdminDashboard");

  } catch (error) {
    console.error("Login error:", error);
    alert("Server error");
  }
};

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="card-left">
          <h3>Navigating your next step!</h3>
          <img src="/public/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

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

            <button type="submit" className="register-btn">
              Login
            </button>

            <p className="login-text">
              Not registered yet?{" "}
              <span
                className="login-link"
                onClick={() => navigate("/register/admin")}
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

export default LoginAdmin;
