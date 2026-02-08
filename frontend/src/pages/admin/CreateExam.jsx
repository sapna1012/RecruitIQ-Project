import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CreateExam.css"; // import CSS file
import Swal from 'sweetalert2';

function CreateExam() {
  const navigate = useNavigate();
  const [exam, setExam] = useState({
    title: "",
    description: "",
    duration: "",
    total_marks: ""
  });

  const submitExam = async () => {
    try {
      const res = await axios.post("http://localhost:5000/exams", exam);
      const examId = res.data.exam_id;
      navigate(`/add-question/${examId}`);
    } catch (err) {
      console.error("Error creating exam:", err);
     // alert("Failed to create exam. Check backend connection.");
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Failed to create exam. please filled given fields.!",
      });
    }
  };

  return (
    <div className="create-exam-page">
      <div className="create-exam-card">
        <h2>Create New Exam</h2>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            placeholder="Enter exam title"
            value={exam.title}
            onChange={(e) => setExam({ ...exam, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Enter exam description"
            value={exam.description}
            onChange={(e) => setExam({ ...exam, description: e.target.value })}
          />
        </div>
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
        <button className="submit-btn" onClick={submitExam}>
          Create Exam
        </button>
      </div>
    </div>
  );
}

export default CreateExam;