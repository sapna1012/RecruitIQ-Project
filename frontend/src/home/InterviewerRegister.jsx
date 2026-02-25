import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios"; // ✅ centralized axios

function InterviewerRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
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
      // ✅ Register interviewer/admin
      const res = await api.post("/api/auth/admin/register", formData);
      const data = res.data;

      if (!res.status || res.status >= 400) {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: data.message || "Please try again",
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Admin Registered Successfully 🎉",
        showConfirmButton: false,
        timer: 2000,
      });

      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: error.response?.data?.message || "Something went wrong",
      });
    }
  };

  return (
    <div className="register-container">
      <h2>Admin Registration</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          required
          onChange={handleChange}
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          required
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          onChange={handleChange}
        />

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default InterviewerRegister;