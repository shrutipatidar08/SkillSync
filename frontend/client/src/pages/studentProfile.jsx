
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api/axios";
import "../App.css";

function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStudent() {
      try {
        const response = await API.get(`/students/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });

        setStudent(response.data);
      } catch (error) {
        alert(error.response?.data?.message || "Unable to load profile");
      } finally {
        setLoading(false);
      }
    }

    fetchStudent();
  }, [id]);

  if (loading) return <p>Loading profile...</p>;
  if (!student) return <p>Student not found.</p>;

  return (
    <div className="discover-page">
      <nav className="discover-header">
        <Link to="/" className="discover-logo">SkillSync</Link>
        <div className="discover-nav-links">
          <Link to="/discover">Discover</Link>
          <Link to="/requests">Requests</Link>
          <Link to="/connections">Connections</Link>
        </div>
      </nav>

      <main className="discover-content">
        <div className="student-card profile-view-card">
          <div className="student-avatar profile-view-avatar">
            {student.name.charAt(0).toUpperCase()}
          </div>

          <h1>{student.name}</h1>
          <p className="student-college">{student.college}</p>
          <p className="student-bio">{student.bio || "No bio added yet."}</p>

          <div className="student-section">
            <h4>Skills</h4>
            <div className="student-tags">
              {(student.skills || []).map(skill => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </div>

          <div className="student-section">
            <h4>Interests</h4>
            <div className="student-tags interests-tags">
              {(student.interests || []).map(interest => (
                <span key={interest}>{interest}</span>
              ))}
            </div>
          </div>

          <div className="profile-social-links">
            {student.github && (
              <a href={student.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            )}

            {student.linkedin && (
              <a href={student.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            )}
          </div>

          <Link to="/discover" className="connect-btn">
            Back to Discover
          </Link>
        </div>
      </main>
    </div>
  );
}

export default StudentProfile;
