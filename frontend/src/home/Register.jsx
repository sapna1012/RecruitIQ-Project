import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Register.css";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    domain: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Welcome to Recruit IQ 🚀 Your application is submitted!");
    console.log(formData);
  };

  return (
    <div className="register-page">
      <div className="register-card">
        {/* LEFT IMAGE SIDE */}
        <div className="card-left">
          <h3>Navigating your Next Step !</h3>
          <img src="images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM SIDE */}
        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitle">Start your internship journey with us</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input type="text" name="name" required onChange={handleChange} />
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
                name="phone"
                required
                onChange={handleChange}
              />
              <label>Phone Number</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="branch"
                required
                onChange={handleChange}
              />
              <label>Branch/Stream</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="college"
                required
                onChange={handleChange}
              />
              <label>College / University</label>
            </div>

            {/* DOMAIN DROPDOWN */}
            <div className="input-group">
              <select
                name="domain"
                value={formData.domain}
                required
                onChange={handleChange}
              >
                <option value="" disabled hidden></option>
                <option value="Web Development">Web Development</option>
                <option value="App Development">App Development</option>
                <option value="Data Science">Data Science</option>
                <option value="AI / ML">AI / ML</option>
                <option value="Cyber Security">Cyber Security</option>
                <option value="UI / UX">UI / UX</option>
              </select>
              <label>Internship Domain</label>
            </div>

            {/* PASSWORD */}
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

            {/* LOGIN LINK */}
            <p className="login-text">
              Already registered?{" "}
              <span className="login-link" onClick={() => navigate("/login")}>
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
