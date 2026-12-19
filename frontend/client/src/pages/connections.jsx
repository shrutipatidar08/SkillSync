
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import "../App.css";

function Connections() {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchConnections() {
      try {
        const response = await API.get("/connections/connections", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });

        setConnections(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load connections"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchConnections();
  }, []);

  return (
    <div className="discover-page">
      <nav className="discover-header">
        <Link to="/" className="discover-logo">SkillSync</Link>

        <div className="discover-nav-links">
          <Link to="/">Home</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/discover">Discover</Link>
          <Link to="/requests">Requests</Link>
        </div>
      </nav>

      <main className="discover-content">
        <div className="discover-title-section">
          <span className="discover-label">YOUR COMMUNITY</span>
          <h1 className="discover-heading">
            My <span>Connections</span>
          </h1>
          <p>Students you're connected with on SkillSync.</p>
        </div>

        <div className="discover-results">
          <h2>Connected Students</h2>
          <p>{connections.length} connections</p>
        </div>

        {loading ? (
          <p>Loading connections...</p>
        ) : error ? (
          <p>{error}</p>
        ) : connections.length > 0 ? (
          <div className="student-grid">
            {connections.map((student) => (
              <div className="student-card" key={student._id}>
                <div className="student-card-top">
                 <div className="student-avatar">
  {student.profilePicture ? (
    <img
      src={student.profilePicture}
      alt={student.name}
    />
  ) : (
    student.name?.charAt(0).toUpperCase()
  )}
</div>
                  <span className="student-status">Connected</span>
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

                <div className="student-section">
                  <h4>Interests</h4>
                  <div className="student-tags interests-tags">
                    {(student.interests || []).map((interest) => (
                      <span key={interest}>{interest}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h3>No connections yet</h3>
            <p>Discover students and start building your network!</p>
            <Link to="/discover" className="connect-btn">
              Discover Students
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export default Connections;

