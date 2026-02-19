import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import "./Register.css";

function Register() {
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
const { setUser } = useAuth();
  // 🔹 Fetch domains
  useEffect(() => {
    fetch("http://localhost:5000/api/domains")
      .then(res => res.json())
      .then(data => setDomains(data))
      .catch(err => console.error("Error fetching domains:", err));
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    // 1️⃣ Register student
    const response = await fetch(
      "http://localhost:5000/api/auth/student/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Registration failed");
      return;
    }

    // 2️⃣ Auto-login (VERY IMPORTANT → include credentials)
    const loginRes = await fetch(
      "http://localhost:5000/api/auth/student/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // ✅ REQUIRED
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      }
    );

    const loginData = await loginRes.json();

    if (!loginRes.ok) {
      alert(loginData.message || "Login after registration failed");
      return;
    }

    // ✅ No localStorage needed
    // Cookies are automatically saved by browser
setUser(data.user);
    navigate("/StudentDashboard");

  } catch (error) {
    console.error("Registration error:", error);
    alert("Server error. Try again later.");
  }
};

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="card-left">
          <h3>Navigating your Next Step !</h3>
          <img src="/public/images/sideimg.png" alt="Internship" />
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
              <input type="email" name="email" required onChange={handleChange} />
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
              <input type="text" name="branch" required onChange={handleChange} />
              <label>Branch / Stream</label>
            </div>

            <div className="input-group">
              <input type="text" name="college" required onChange={handleChange} />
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
                {domains.map(domain => (
                  <option key={domain.domain_id} value={domain.domain_id}>
                    {domain.domain_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <input type="password" name="password" required onChange={handleChange} />
              <label>Password</label>
            </div>

            <button type="submit" className="register-btn" >
              Apply Now
            </button>

            <p className="login-text">
              Already registered?{" "}
              <span className="login-link" onClick={() => navigate("/login/student")}>
                Login
              </span>
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
