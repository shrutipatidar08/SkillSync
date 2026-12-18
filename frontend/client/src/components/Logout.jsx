
import { useNavigate } from "react-router-dom";

function Logout() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("student");
    navigate("/login");
  }

  // Login nahi hai toh Logout button show mat karo
  if (!token) return null;

  return (
    <button onClick={handleLogout} className="logout-btn">
      Logout
    </button>
  );
}

export default Logout;
