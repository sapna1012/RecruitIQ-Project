import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";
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
 const { setUser } = useAuth();
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Register Admin
      const res = await fetch(
        "http://localhost:5000/api/auth/admin/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        }
      );

      const data = await res.json();

    if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: data.message || "Please try again",
        });
        return;
      }

      // 2️⃣ Auto-login (IMPORTANT → include credentials)
      const loginRes = await fetch(
        "http://localhost:5000/api/auth/admin/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include", // ✅ VERY IMPORTANT
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        }
      );

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: loginData.message || "Could not log in",
        });
        return;
      }
setUser(data.user);

      // ✅ Success
      Swal.fire({
        icon: "success",
        title: "Admin Registered Successfully 🎉",
        showConfirmButton: false,
        timer: 2000,
      });


      // ✅ No localStorage needed
      navigate("/AdminDashboard");

    } catch (error) {
      console.error("Registration error:", error);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Something went wrong. Try again later.",
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        {/* LEFT SIDE */}
        <div className="card-left">
          <h3>Navigating your Next Step!</h3>

          {/* ✅ FIXED IMAGE PATH */}
          <img src="/images/sideimg.png" alt="Internship" />

          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM */}
        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitles">
            Start your internship journey with us
          </p>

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
