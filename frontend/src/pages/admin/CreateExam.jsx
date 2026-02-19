// 


import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CreateExam.css";
import Swal from "sweetalert2";

function CreateExam() {
  const navigate = useNavigate();

  const [domains, setDomains] = useState([]);

  const [exam, setExam] = useState({
    title: "",
    description: "",
    duration: "",
    total_marks: "",
    domainType: "existing", // existing | new
    domain_id: "",
    new_domain_name: ""
  });

  // fetch domains for dropdown
  useEffect(() => {
  axios.get(
    "http://localhost:5000/api/domains",
    {
      withCredentials: true   // 👈 required for cookies
    }
  )
    .then(res => setDomains(res.data))
    .catch(err => console.log(err));
}, []);


  const submitExam = async () => {
    try {
      const res = await axios.post(
  "http://localhost:5000/exams",
  exam,
  {
    withCredentials: true   // 👈 required for cookies
  }
);
      const examId = res.data.exam_id;

      Swal.fire({
        icon: "success",
        title: "Exam Created!",
        text: "Exam created and domain assigned successfully"
      });

      navigate(`/add-question/${examId}`);

    } catch (err) {
      console.error("Error creating exam:", err);
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Failed to create exam"
      });
    }
  };

  return (
    <div className="create-exam-page">
      <div className="create-exam-card">
        <h2>Create New Exam</h2>

        {/* Title */}
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            placeholder="Enter exam title"
            value={exam.title}
            onChange={(e) => setExam({ ...exam, title: e.target.value })}
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={exam.description}
            placeholder="Enter exam description"
            onChange={(e) => setExam({ ...exam, description: e.target.value })}
          />
        </div>

        {/* Duration & Marks */}
        <div className="form-row">
          <div className="form-group">
            <label>Duration (min)</label>
            <input
              type="number"
              placeholder="60"
              value={exam.duration}
              onChange={(e) => setExam({ ...exam, duration: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Total Marks</label>
            <input
              type="number"
              placeholder="100"
              value={exam.total_marks}
              onChange={(e) => setExam({ ...exam, total_marks: e.target.value })}
            />
          </div>
        </div>

        <div className="form-row">
            <div className="form-group">
             <label>Start Date & Time</label>
             <input
               type="datetime-local"
               value={exam.start_time}
               onChange={(e) => setExam({ ...exam, start_time: e.target.value })}
             />
          </div>

         <div className="form-group">
            <label>End Date & Time</label>
             <input
              type="datetime-local"
               value={exam.end_time}
               onChange={(e) => setExam({ ...exam, end_time: e.target.value })}
             />
           </div>
         </div>


        {/* Domain Type */}
        <div className="form-group">
          <label>Select Domain Type</label>
          <select
            value={exam.domainType}
            onChange={(e) =>
              setExam({ ...exam, domainType: e.target.value })
            }
          >
            <option value="existing">Existing Domain</option>
            <option value="new">New Domain</option>
          </select>
        </div>

        {/* Existing Domain Dropdown */}
        {exam.domainType === "existing" && (
          <div className="form-group">
            <label>Select Domain</label>
            <select
              value={exam.domain_id}
              onChange={(e) =>
                setExam({ ...exam, domain_id: e.target.value })
              }
            >
              <option value="">-- Select Domain --</option>
              {domains.map((d) => (
                <option key={d.domain_id} value={d.domain_id}>
                  {d.domain_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* New Domain Input */}
        {exam.domainType === "new" && (
          <div className="form-group">
            <label>New Domain Name</label>
            <input
              type="text"
              placeholder="Enter new domain"
              value={exam.new_domain_name}
              onChange={(e) =>
                setExam({ ...exam, new_domain_name: e.target.value })
              }
            />
          </div>
        )}

        <button className="submit-btn" onClick={submitExam}>
          Create Exam
        </button>
      </div>
    </div>
  );
}

export default CreateExam;