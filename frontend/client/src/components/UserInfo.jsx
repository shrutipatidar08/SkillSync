
import { Link } from "react-router-dom";

function UserInfo() {
  const student = JSON.parse(localStorage.getItem("student") || "null");

  if (!student) return null;

  return (
    <div className="user-info">
      <span>
        Logged in as: <strong>{student.name}</strong>
      </span>

      <Link to="/profile" className="my-profile-link">
        My Profile
      </Link>
    </div>
  );
}

export default UserInfo;
