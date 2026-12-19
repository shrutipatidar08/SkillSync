
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../App.css";
import API from "../api/axios";

function Profile() {
  const [collegeName, setCollegeName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
const [profilePicture, setProfilePicture] = useState("");
const [photoLoading, setPhotoLoading] = useState(false);
  const skillOptions = [
    "C++", "Java", "Python", "JavaScript", "React",
    "Node.js", "MongoDB", "SQL", "HTML/CSS", "Express.js"
  ];

  const interestOptions = [
    "Web Development", "App Development", "AI/ML",
    "Data Structures & Algorithms", "Open Source",
    "Hackathons", "Cloud Computing", "Cyber Security"
  ];

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await API.get("/profile", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });

        const student = response.data;
setProfilePicture(student.profilePicture || "");
        setCollegeName(student.college || "");
        setBio(student.bio || "");
        setSkills(student.skills || []);
        setInterests(student.interests || []);
        setGithub(student.github || "");
        setLinkedin(student.linkedin || "");
        setIsSaved(true);

      } catch (error) {
        console.log("Profile not loaded:", error.response?.data?.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  // Profile completion calculation
  const totalFields = 6;

  const completedFields = [
    collegeName.trim(),
    bio.trim(),
    skills.length > 0,
    interests.length > 0,
    github.trim(),
    linkedin.trim()
  ].filter(Boolean).length;

  const completion = Math.round(
    (completedFields / totalFields) * 100
  );

  function handleSkillChange(skill) {
    setSkills((previous) =>
      previous.includes(skill)
        ? previous.filter((item) => item !== skill)
        : [...previous, skill]
    );
    setIsSaved(false);
  }

  function handleInterestChange(interest) {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest]
    );
    setIsSaved(false);
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!collegeName.trim() || !bio.trim()) {
      alert("Please fill all fields");
      return;
    }

    if (skills.length === 0) {
      alert("Please select at least one skill");
      return;
    }

    try {
      const response = await API.put(
        "/profile",
        {
          college: collegeName,
          bio,
          skills,
          interests,
          github,
          linkedin
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      setIsSaved(true);
      alert(response.data.message);

    } catch (error) {
      alert(error.response?.data?.message || "Profile update failed");
    }
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }
async function handlePhotoUpload(e) {
  const file = e.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please select an image");
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image must be smaller than 5 MB");
    e.target.value = "";
    return;
  }

  const formData = new FormData();
  formData.append("profilePicture", file);

  try {
    setPhotoLoading(true);

    const response = await API.post("/profile/photo", formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    setProfilePicture(response.data.profilePicture);

    const student = JSON.parse(
      localStorage.getItem("student") || "{}"
    );

    student.profilePicture = response.data.profilePicture;
    localStorage.setItem("student", JSON.stringify(student));

    alert(response.data.message);
  } catch (error) {
    alert(error.response?.data?.message || "Photo upload failed");
  } finally {
    setPhotoLoading(false);
    e.target.value = "";
  }
}

async function handleRemovePhoto() {
  if (!window.confirm("Remove your profile picture?")) return;

  try {
    setPhotoLoading(true);

    const response = await API.delete("/profile/photo", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });

    setProfilePicture("");

    const student = JSON.parse(
      localStorage.getItem("student") || "{}"
    );

    student.profilePicture = "";
    localStorage.setItem("student", JSON.stringify(student));

    alert(response.data.message);
  } catch (error) {
    alert(error.response?.data?.message || "Unable to remove photo");
  } finally {
    setPhotoLoading(false);
  }
}
  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-header">
          <Link to="/" className="profile-logo">SkillSync</Link>
          <span className="profile-step">PROFILE SETUP</span>
        </div>

        <div className="profile-heading">
          <h1>Build Your Developer Profile</h1>
          <p>
            Tell other students about yourself and find
            people to learn and build with.
          </p>
          <div className="profile-photo-section">
  <div className="profile-photo-avatar">
    {profilePicture ? (
      <img src={profilePicture} alt="Profile" />
    ) : (
      collegeName.charAt(0).toUpperCase() || "S"
    )}
  </div>

  <label className="photo-upload-btn">
    {photoLoading ? "Please wait..." : "Upload / Change Photo"}

    <input
      type="file"
      accept="image/*"
      onChange={handlePhotoUpload}
      disabled={photoLoading}
      hidden
    />
  </label>

  {profilePicture && (
    <button
      type="button"
      className="photo-remove-btn"
      onClick={handleRemovePhoto}
      disabled={photoLoading}
    >
      Remove Photo
    </button>
  )}
</div>
        </div>

        {/* Profile Completion */}
        <div className="completion-section">
          <h3>Profile Completion</h3>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p>{completion}% completed</p>
        </div>

        <form onSubmit={handleSave}>

          <div className="profile-form-group">
            <label>College / University</label>
            <input
              type="text"
              value={collegeName}
              placeholder="Enter your college name"
              onChange={(e) => {
                setCollegeName(e.target.value);
                setIsSaved(false);
              }}
            />
          </div>

          <div className="profile-form-group">
            <label>About Yourself</label>
            <textarea
              value={bio}
              placeholder="Tell us about yourself..."
              onChange={(e) => {
                setBio(e.target.value);
                setIsSaved(false);
              }}
            />
            <small>Write a short introduction about yourself.</small>
          </div>

          <div className="profile-form-group">
            <label>Select Your Skills</label>
            <div className="options-container">
              {skillOptions.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  className={skills.includes(skill) ? "option-btn selected" : "option-btn"}
                  onClick={() => handleSkillChange(skill)}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          <div className="profile-form-group">
            <label>Select Your Interests</label>
            <div className="options-container">
              {interestOptions.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={interests.includes(interest) ? "option-btn selected" : "option-btn"}
                  onClick={() => handleInterestChange(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <div className="profile-form-group">
            <label>GitHub Profile</label>
            <input
              type="url"
              placeholder="https://github.com/username"
              value={github}
              onChange={(e) => {
                setGithub(e.target.value);
                setIsSaved(false);
              }}
            />
          </div>

          <div className="profile-form-group">
            <label>LinkedIn Profile</label>
            <input
              type="url"
              placeholder="https://linkedin.com/in/username"
              value={linkedin}
              onChange={(e) => {
                setLinkedin(e.target.value);
                setIsSaved(false);
              }}
            />
          </div>

          <button type="submit" className="primary-btn profile-save-btn">
            Save Profile
          </button>

        </form>

        {isSaved && (
          <div className="saved-profile">
            <div className="profile-avatar">
  {profilePicture ? (
    <img src={profilePicture} alt="Profile" />
  ) : (
    collegeName.charAt(0).toUpperCase()
  )}
</div>

            <h2>Your Profile</h2>
            <p><strong>College:</strong> {collegeName}</p>
            <p><strong>About:</strong> {bio}</p>
            <p><strong>Skills:</strong> {skills.join(", ")}</p>
            <p><strong>Interests:</strong> {interests.join(", ") || "Not selected"}</p>
            <p><strong>GitHub:</strong> {github || "Not added"}</p>
            <p><strong>LinkedIn:</strong> {linkedin || "Not added"}</p>

            <span className="profile-status">Profile saved</span>
          </div>
        )}

      </div>
    </div>
  );
}

export default Profile;
