import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios"; // centralized axios
import "./Register.css";

function RegisterStudent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    branch: "",
    college: "",
    domain_id: "",
    password: "",
  });

  const [domains, setDomains] = useState([]);

  // 🔹 Fetch domains
  useEffect(() => {
    api
      .get("/api/domains")
      .then((res) => setDomains(res.data))
      .catch((err) => console.error("Error fetching domains:", err));
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1️⃣ Register student
      await api.post("/api/auth/student/register", formData);

      // 2️⃣ Auto-login after registration
      await api.post("/api/auth/student/login", {
        email: formData.email,
        password: formData.password,
      });

      Swal.fire({
        icon: "success",
        title: "Registered & Logged in Successfully 🎉",
        showConfirmButton: false,
        timer: 2000,
      });

      navigate("/StudentDashboard");
    } catch (error) {
      console.error("Registration error:", error);
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: error.response?.data?.message || "Server error. Try again later.",
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="card-left">
          <h3>Navigating your Next Step!</h3>
          <img src="/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitles">Start your internship journey with us</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
              <label>Full Name</label>
            </div>

            <div className="input-group">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <label>Email Address</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="phone_number"
                value={formData.phone_number}
                pattern="[0-9]{10}"
                maxLength="10"
                onChange={handleChange}
                required
              />
              <label>Phone Number</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                required
              />
              <label>Branch / Stream</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="college"
                value={formData.college}
                onChange={handleChange}
                required
              />
              <label>College / University</label>
            </div>

            <div className="input-group">
              <select
                name="domain_id"
                value={formData.domain_id}
                onChange={handleChange}
                required
              >
                <option value="" disabled hidden>
                  Select Domain
                </option>
                {domains.map((domain) => (
                  <option key={domain.domain_id} value={domain.domain_id}>
                    {domain.domain_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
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
                onClick={() => navigate("/login/student")}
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

export default RegisterStudent;