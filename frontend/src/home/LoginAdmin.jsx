import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios"; // centralized axios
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Login via centralized axios instance
      const res = await api.post("/api/auth/admin/login", formData);
      const data = res.data;

      // ✅ Success alert
      Swal.fire({
        icon: "success",
        title: "Login Successful 🎉",
        showConfirmButton: false,
        timer: 1500,
      });

      // Redirect to Admin Dashboard
      navigate("/AdminDashboard");
    } catch (error) {
      console.error("Login error:", error);
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: error.response?.data?.message || "Server error",
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        {/* LEFT SIDE */}
        <div className="card-left">
          <h3>Navigating your next step!</h3>
          <img src="/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT SIDE FORM */}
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