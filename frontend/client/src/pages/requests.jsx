
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import "../App.css";

function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  async function fetchRequests() {
    try {
      const response = await API.get("/connections/requests", { headers });
      setRequests(response.data);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to load requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  async function handleAccept(requestId) {
    try {
      setProcessingId(requestId);

      await API.post(
        "/connections/accept",
        { requestId },
        { headers }
      );

      setRequests((prev) =>
        prev.filter((student) => student._id !== requestId)
      );

      alert("Connection accepted!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to accept request");
    } finally {
      setProcessingId("");
    }
  }

  async function handleReject(requestId) {
    try {
      setProcessingId(requestId);

      await API.post(
        "/connections/reject",
        { requestId },
        { headers }
      );

      setRequests((prev) =>
        prev.filter((student) => student._id !== requestId)
      );

      alert("Request rejected");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to reject request");
    } finally {
      setProcessingId("");
    }
  }

  return (
    <div className="discover-page">
      <nav className="discover-header">
        <Link to="/" className="discover-logo">SkillSync</Link>

        <div className="discover-nav-links">
          <Link to="/">Home</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/discover">Discover</Link>
          <Link to="/connections">Connections</Link>
        </div>
      </nav>

      <main className="discover-content">
        <div className="discover-title-section">
          <span className="discover-label">YOUR NETWORK</span>
          <h1 className="discover-heading">
            Connection <span>Requests</span>
          </h1>
          <p>Manage students who want to connect with you.</p>
        </div>

        <div className="discover-results">
          <h2>Received Requests</h2>
          <p>{requests.length} pending requests</p>
        </div>

        {loading ? (
          <p>Loading requests...</p>
        ) : requests.length > 0 ? (
          <div className="student-grid">
            {requests.map((student) => (
              <div className="student-card" key={student._id}>
                <div className="student-card-top">
                  <div className="student-avatar">
                    {student.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="student-status">Wants to connect</span>
                </div>

                <h3>{student.name}</h3>
                <p className="student-college">{student.college}</p>
                <p className="student-bio">{student.bio}</p>

                <div className="student-section">
                  <h4>Skills</h4>
                  <div className="student-tags">
                    {(student.skills || []).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="request-actions">
                  <button
                    className="connect-btn"
                    disabled={processingId === student._id}
                    onClick={() => handleAccept(student._id)}
                  >
                    {processingId === student._id ? "Please wait..." : "Accept"}
                  </button>

                  <button
                    className="reject-btn"
                    disabled={processingId === student._id}
                    onClick={() => handleReject(student._id)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h3>No pending requests</h3>
            <p>When someone sends you a request, it will appear here.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Requests;
