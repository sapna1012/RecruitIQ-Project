import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios"; // centralized axios (optional)

import "./Register.css";

export default function AdminRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Register Admin
      const res = await api.post("/api/auth/admin/register", formData);
      const data = res.data;

      // Check response
      if (!res.status || res.status >= 400) {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: data.message || "Please try again",
        });
        return;
      }

      // 2️⃣ Auto-login (cookies handled by axios)
      await api.post("/api/auth/admin/login", {
        email: formData.email,
        password: formData.password,
      });

      Swal.fire({
        icon: "success",
        title: "Admin Registered Successfully 🎉",
        showConfirmButton: false,
        timer: 2000,
      });

      navigate("/AdminDashboard");
    } catch (error) {
      console.error("Registration error:", error);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text:
          error.response?.data?.message ||
          "Something went wrong. Try again later.",
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        {/* LEFT SIDE */}
        <div className="card-left">
          <h3>Navigating your Next Step!</h3>
          <img src="/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM */}
        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitles">Start your internship journey with us</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="full_name"
                required
                onChange={handleChange}
              />
              <label>Full Name</label>
            </div>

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
                type="text"
                name="phone_number"
                pattern="[0-9]{10}"
                maxLength="10"
                required
                onChange={handleChange}
              />
              <label>Phone Number</label>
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
              Apply Now
            </button>

            <p className="login-text">
              Already registered?{" "}
              <span
                className="login-link"
                onClick={() => navigate("/login/admin")}
              >
                Login
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}