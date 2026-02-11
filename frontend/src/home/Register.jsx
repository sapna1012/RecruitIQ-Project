// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import "./Register.css";

// function Register() {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     branch: "",
//     college: "",
//     domain_id: "",
//     password: "",
//   });

//   const [domains, setDomains] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//   fetch("http://localhost:5000/api/domains")
//     .then(res => res.json())
//     .then(data => setDomains(data))
//     .catch(err => console.error("Error fetching domains:", err));
// }, []);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const response = await fetch(
//         "http://localhost:5000/api/students/register",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(formData),
//         },
//       );

//       const data = await response.json();

//       if (response.ok) {
//         alert("Welcome to Recruit IQ 🚀 Registration successful!");
//         navigate("/StudentDashboard");
//       } else {
//         alert(data.message || "Registration failed");
//       }
//     } catch (error) {
//       console.error(error);
//       alert("Server error. Try again later.");
//     }
//   };

//   return (
//     <div className="register-page">
//       <div className="register-card">
//         {/* LEFT IMAGE SIDE */}
//         <div className="card-left">
//           <h3>Navigating your Next Step !</h3>
//           <img src="images/sideimg.png" alt="Internship" />
//           <p>Learn. Grow. Lead.</p>
//         </div>

//         {/* RIGHT FORM SIDE */}
//         <div className="card-right">
//           <h2>Join Recruit IQ</h2>
//           <p className="subtitles">Start your internship journey with us</p>

//           <form onSubmit={handleSubmit}>
//             <div className="input-group">
//               <input type="text" name="name" required onChange={handleChange} />
//               <label>Full Name</label>
//             </div>

//             <div className="input-group">
//               <input
//                 type="email"
//                 name="email"
//                 required
//                 onChange={handleChange}
//               />
//               <label>Email Address</label>
//             </div>

//             <div className="input-group">
//               <input
//                 type="text"
//                 name="phone"
//                 pattern="[0-9]{10}"
//                 maxLength="10"
//                 required
//                 onChange={handleChange}
//               />
//               <label>Phone Number</label>
//             </div>

//             <div className="input-group">
//               <input
//                 type="text"
//                 name="branch"
//                 required
//                 onChange={handleChange}
//               />
//               <label>Branch/Stream</label>
//             </div>

//             <div className="input-group">
//               <input
//                 type="text"
//                 name="college"
//                 required
//                 onChange={handleChange}
//               />
//               <label>College / University</label>
//             </div>

//             {/* DOMAIN DROPDOWN */}
//             <div className="input-group">
//               <select
//                 name="domain_id"
//                 value={formData.domain_id}
//                 onChange={handleChange}
//                 required
//               >
//                 <option value="" disabled hidden>
//                   Select Domain
//                 </option>
//                 {domains.map((d) => (
//                   <option key={d.domain_id} value={d.domain_id}>
//                     {d.domain_name}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* PASSWORD */}
//             <div className="input-group">
//               <input
//                 type="password"
//                 name="password"
//                 required
//                 onChange={handleChange}
//               />
//               <label>Password</label>
//             </div>

//             <button type="submit" className="register-btn">
//               Apply Now
//             </button>

//             {/* LOGIN LINK */}
//             <p className="login-text">
//               Already registered?{" "}
//               <span className="login-link" onClick={() => navigate("/login")}>
//                 Login
//               </span>
//             </p>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Register;


import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    branch: "",
    college: "",
    domain_id: "",
    password: "",
  });

  const [domains, setDomains] = useState([]);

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
      const response = await fetch(
        "http://localhost:5000/api/students/register",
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

      // ✅ CLEAR OLD STUDENT
      localStorage.removeItem("student");

      // ✅ SAVE NEW STUDENT
      localStorage.setItem(
        "student",
        JSON.stringify({
          student_id: data.studentId,
          name: formData.name,
          email: formData.email,
          domain_id: formData.domain_id,
        })
      );

      alert("Welcome to Recruit IQ 🚀 Registration successful!");
      navigate("/StudentDashboard");

    } catch (error) {
      console.error("Registration error:", error);
      alert("Server error. Try again later.");
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        {/* LEFT SIDE */}
        <div className="card-left">
          <h3>Navigating your Next Step !</h3>
          <img src="images/sideimg.png" alt="Internship" />
          <p>Learn. Grow. Lead.</p>
        </div>

        {/* RIGHT FORM */}
        <div className="card-right">
          <h2>Join Recruit IQ</h2>
          <p className="subtitles">Start your internship journey with us</p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input type="text" name="name" required onChange={handleChange} />
              <label>Full Name</label>
            </div>

            <div className="input-group">
              <input type="email" name="email" required onChange={handleChange} />
              <label>Email Address</label>
            </div>

            <div className="input-group">
              <input
                type="text"
                name="phone"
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

            {/* DOMAIN */}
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
