// import { useEffect, useState } from "react";
// import api from "../../api/axios"; // ✅ centralized axios

// export default function Candidates() {
//   const [students, setStudents] = useState([]);

//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   const fetchStudents = async () => {
//     try {
//       const res = await api.get("/api/students/all");
//       setStudents(res.data);
//     } catch (err) {
//       console.error("Error fetching candidates:", err);
//     }
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h2>All Candidates</h2>

//       <table border="1" cellPadding="10" style={{ width: "100%" }}>
//         <thead>
//           <tr>
//             <th>Name</th>
//             <th>Email</th>
//             <th>Domain</th>
//             <th>Exams</th>
//           </tr>
//         </thead>

//         <tbody>
//           {students.length > 0 ? (
//             students.map((s) => (
//               <tr key={s.student_id}>
//                 <td>{s.full_name}</td>
//                 <td>{s.email}</td>
//                 <td>{s.domain_name || "-"}</td>

//                 <td>
//                   {s.exams && s.exams.length > 0 ? (
//                     s.exams.map((exam, i) => (
//                       <div
//                         key={i}
//                         style={{
//                           marginBottom: "10px",
//                           padding: "5px",
//                           borderBottom: "1px solid #ccc",
//                         }}
//                       >
//                         <strong>{exam.exam_title}</strong> <br />
//                         Status: {exam.status || "-"} <br />
//                         Score: {exam.score ?? "Not Attempted"} <br />
//                         Percentage: {exam.percentage ?? "-"}
//                       </div>
//                     ))
//                   ) : (
//                     <span>No Exams Assigned</span>
//                   )}
//                 </td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan="4" style={{ textAlign: "center" }}>
//                 No Candidates Found
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import api from "../../api/axios";
import "./Candidates.css";

export default function Candidates() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedExam, setSelectedExam] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get("/api/students/all");
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching candidates:", err);
    }
  };

  // ✅ SAFE FILTER (NO BREAK)
  const filteredStudents = students.filter((s) => {
    const name = s.full_name || "";
    const email = s.email || "";

    const matchSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase());

    const matchDomain = selectedDomain
      ? s.domain_name === selectedDomain
      : true;

    const matchExam = selectedExam
      ? (s.exams || []).some((e) => e.exam_title === selectedExam)
      : true;

    return matchSearch && matchDomain && matchExam;
  });

  // unique domains & exams
  const domains = [...new Set(students.map((s) => s.domain_name))];

  const exams = [
    ...new Set(
      students.flatMap((s) => (s.exams || []).map((e) => e.exam_title)),
    ),
  ];

  return (
    <div className="main-content">
       <div className="dashboard">
    <div className="candidates-page">
      <h2>All Candidates</h2>

      {/* 🔍 SEARCH + FILTER */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select onChange={(e) => setSelectedDomain(e.target.value)}>
          <option value="">All Domains</option>
          {domains.map((d, i) => (
            <option key={i}>{d}</option>
          ))}
        </select>

        <select onChange={(e) => setSelectedExam(e.target.value)}>
          <option value="">All Exams</option>
          {exams.map((e, i) => (
            <option key={i}>{e}</option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <table className="candidate-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Domain</th>
            <th>Exams</th>
          </tr>
        </thead>

        <tbody>
          {filteredStudents.length > 0 ? (
            filteredStudents.map((s) => (
              <tr key={s.student_id}>
                <td>{s.full_name}</td>
                <td>{s.email}</td>
                <td>{s.domain_name || "-"}</td>

                <td>
                  {s.exams && s.exams.length > 0
                    ? s.exams.map((exam, i) => (
                        <div key={i} className="exam-box">
                          <strong>{exam.exam_title}</strong>
                          <br />
                          Status: {exam.status || "-"} <br />
                          Score: {exam.score ?? "Not Attempted"} <br />
                          Percentage: {exam.percentage ?? "-"}
                        </div>
                      ))
                    : "No Exams"}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="no-data">
                No Candidates Found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    </div>
    </div>
  );
}