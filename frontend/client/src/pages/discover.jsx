
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Logout from "../components/Logout";
import UserInfo from "../components/UserInfo";
import "../App.css";

function Discover() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedInterest, setSelectedInterest] = useState("");
  const [selectedCollege, setSelectedCollege] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [sentRequests, setSentRequests] = useState([]);
  const [sendingId, setSendingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const skillOptions = [
    "C++",
    "Java",
    "Python",
    "JavaScript",
    "React",
    "Node.js",
    "MongoDB",
    "SQL",
    "HTML/CSS",
    "Express.js"
  ];

  const interestOptions = [
    "Web Development",
    "App Development",
    "AI/ML",
    "Data Structures & Algorithms",
    "Open Source",
    "Hackathons",
    "Cloud Computing",
    "Cyber Security"
  ];

  const token = localStorage.getItem("token");

  // Fetch students and logged-in user's sent requests
  useEffect(() => {
    async function fetchData() {
      try {
        const [studentsResponse, profileResponse] =
          await Promise.all([
            API.get("/students", {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }),

            API.get("/profile", {
              headers: {
                Authorization: `Bearer ${token}`
              }
            })
          ]);

        setStudents(studentsResponse.data);

        setSentRequests(
          (profileResponse.data.sentRequests || []).map(
            (request) =>
              typeof request === "string"
                ? request
                : request._id
          )
        );

      } catch (err) {
        console.error("Discover error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load students"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token]);

  // Send connection request
  async function handleConnect(receiverId) {
    try {
      setSendingId(receiverId);

      await API.post(
        "/connections/send",
        { receiverId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSentRequests((previous) => [
        ...previous,
        receiverId
      ]);

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to send connection request"
      );
    } finally {
      setSendingId(null);
    }
  }

  // Clear all filters
  function clearFilters() {
    setSearch("");
    setSelectedSkill("");
    setSelectedInterest("");
    setSelectedCollege("");
    setSortBy("newest");
  }

  // Filter students
  const filteredStudents = students
    .filter((student) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        student.name?.toLowerCase().includes(searchText) ||
        student.college?.toLowerCase().includes(searchText) ||
        student.skills?.some((skill) =>
          skill.toLowerCase().includes(searchText)
        ) ||
        student.interests?.some((interest) =>
          interest.toLowerCase().includes(searchText)
        );

      const matchesSkill =
        !selectedSkill ||
        student.skills?.includes(selectedSkill);

      const matchesInterest =
        !selectedInterest ||
        student.interests?.includes(selectedInterest);

      const matchesCollege =
        !selectedCollege ||
        student.college === selectedCollege;

      return (
        matchesSearch &&
        matchesSkill &&
        matchesInterest &&
        matchesCollege
      );
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
        );
      }

      return (a.name || "").localeCompare(b.name || "");
    });

  // Get unique colleges
  const colleges = [
    ...new Set(
      students
        .map((student) => student.college)
        .filter(Boolean)
    )
  ];

  if (loading) {
    return <p>Loading students...</p>;
  }

  return (
    <div className="discover-page">

      {/* Navbar */}
      <nav className="discover-navbar">
        <Link to="/" className="profile-logo">
          SkillSync
        </Link>

        <div className="discover-nav-links">
          <Link to="/discover">Discover</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/requests">Requests</Link>
          <Link to="/connections">Connections</Link>

          <UserInfo />
          <Logout />
        </div>
      </nav>

      {/* Main Content */}
      <div className="discover-container">

        {/* Heading */}
        <div className="discover-title-section">
          <span className="discover-label">
            FIND YOUR PEOPLE
          </span>

          <h1 className="discover-heading">
            Discover Your <span>Team</span>
          </h1>

          <p>
            Find students, connect with developers and
            build amazing projects together.
          </p>
        </div>

        {/* Search */}
        <div className="discover-search">
          <input
            type="text"
            placeholder="Search by name, college, skills or interests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="discover-filters">

          <select
            value={selectedSkill}
            onChange={(e) =>
              setSelectedSkill(e.target.value)
            }
          >
            <option value="">All Skills</option>

            {skillOptions.map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>

          <select
            value={selectedInterest}
            onChange={(e) =>
              setSelectedInterest(e.target.value)
            }
          >
            <option value="">All Interests</option>

            {interestOptions.map((interest) => (
              <option key={interest} value={interest}>
                {interest}
              </option>
            ))}
          </select>

          <select
            value={selectedCollege}
            onChange={(e) =>
              setSelectedCollege(e.target.value)
            }
          >
            <option value="">All Colleges</option>

            {colleges.map((college) => (
              <option key={college} value={college}>
                {college}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name A-Z</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="clear-filter-btn"
          >
            Clear Filters
          </button>

        </div>

        {/* Result Count */}
        <p className="result-count">
          Showing {filteredStudents.length} of {students.length} students
        </p>

        {/* Error */}
        {error && (
          <div className="empty-state">
            <h3>{error}</h3>
          </div>
        )}

        {/* Student Cards */}
        {!error && filteredStudents.length > 0 && (
          <div className="students-grid">

            {filteredStudents.map((student) => (
              <div
                className="student-card"
                key={student._id}
              >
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
                <h2>{student.name}</h2>

                <p className="student-college">
                  {student.college}
                </p>

                <p className="student-bio">
                  {student.bio || "No bio added yet."}
                </p>

                <div className="student-details">
                  <h4>Skills</h4>

                  <div className="student-tags">
                    {student.skills?.length > 0 ? (
                      student.skills.map((skill) => (
                        <span key={skill}>
                          {skill}
                        </span>
                      ))
                    ) : (
                      <small>No skills added</small>
                    )}
                  </div>
                </div>

                <div className="student-details">
                  <h4>Interests</h4>

                  <div className="student-tags">
                    {student.interests?.length > 0 ? (
                      student.interests.map((interest) => (
                        <span key={interest}>
                          {interest}
                        </span>
                      ))
                    ) : (
                      <small>No interests added</small>
                    )}
                  </div>
                </div>

                {/* View Profile */}
                <Link
                  to={`/student/${student._id}`}
                  className="view-profile-btn"
                >
                  View Profile
                </Link>

                {/* Connect */}
                <button
                  className="connect-btn"
                  disabled={
                    sentRequests.includes(student._id) ||
                    sendingId === student._id
                  }
                  onClick={() =>
                    handleConnect(student._id)
                  }
                >
                  {sendingId === student._id
                    ? "Sending..."
                    : sentRequests.includes(student._id)
                    ? "Request Sent"
                    : "Connect"}
                </button>

              </div>
            ))}

          </div>
        )}

        {/* No Students Found */}
        {!error && filteredStudents.length === 0 && (
          <div className="empty-state">
            <h3>No students found</h3>
            <p>
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="clear-filter-btn"
            >
              Clear Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default Discover;
