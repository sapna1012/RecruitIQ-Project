import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    console.log("Sending Data:", formData);

    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/auth/admin/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

     // ✅ Save token in localStorage
  localStorage.setItem("accessToken", data.token);
  localStorage.setItem("role", "admin");

  // ✅ Navigate to Admin Dashboard
 
    alert("Admin Registered Successfully 🎉");
    navigate("/AdminDashboard");
  };
return (
    <div className="register-page">
      <div className="register-card">

        {/* LEFT SIDE */}
        <div className="card-left">
          <h3>Navigating your Next Step !</h3>
          <img src="/public/images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM */}
        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitles">Start your internship journey with us</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input type="text" name="full_name" required onChange={handleChange} />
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

          

            {/* PASSWORD */}
            <div className="input-group">
              <input type="password" name="password" required onChange={handleChange} />
              <label>Password</label>
            </div>

            <button type="submit" className="register-btn">
              Apply Now
            </button>

            <p className="login-text">
              Already registered?{" "}
              <span className="login-link" onClick={() => navigate("/login/admin")}>
                Login
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}


