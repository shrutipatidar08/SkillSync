
import { createContext, useContext, useState } from "react";

const ConnectionContext = createContext();

const initialStudents = [
  {
    id: 1,
    name: "Aarav Sharma",
    college: "IPS Academy",
    bio: "Frontend developer interested in building projects.",
    skills: ["React", "JavaScript", "CSS"],
    interests: ["Web Development", "Hackathons"],
  },
  {
    id: 2,
    name: "Priya Verma",
    college: "IIT Indore",
    bio: "DSA enthusiast who loves problem solving.",
    skills: ["C++", "Java", "Python"],
    interests: ["DSA", "Open Source"],
  },
  {
    id: 3,
    name: "Rahul Patel",
    college: "DAVV Indore",
    bio: "Backend developer learning full-stack development.",
    skills: ["Node.js", "MongoDB", "Express.js"],
    interests: ["Web Development", "AI/ML"],
  },
  {
    id: 4,
    name: "Sneha Gupta",
    college: "IPS Academy",
    bio: "Exploring machine learning and data science.",
    skills: ["Python", "SQL", "Java"],
    interests: ["AI/ML", "Hackathons"],
  },
];

const initialRequests = [
  {
    id: 5,
    name: "Ananya Sharma",
    college: "IPS Academy",
    bio: "Looking for a React project partner.",
    skills: ["React", "JavaScript"],
    interests: ["Web Development"],
  },
  {
    id: 6,
    name: "Rohan Verma",
    college: "IIT Indore",
    bio: "Let's practice DSA together!",
    skills: ["C++", "DSA"],
    interests: ["DSA", "Problem Solving"],
  },
  {
    id: 7,
    name: "Kavya Patel",
    college: "DAVV Indore",
    bio: "Would love to collaborate on an AI project.",
    skills: ["Python", "AI/ML"],
    interests: ["AI/ML", "Projects"],
  },
];

export function ConnectionProvider({ children }) {
  const [students] = useState(initialStudents);
  const [sentRequests, setSentRequests] = useState([]);
  const [requests, setRequests] = useState(initialRequests);
  const [connections, setConnections] = useState([]);

  function sendRequest(studentId) {
    setSentRequests((previous) =>
      previous.includes(studentId)
        ? previous
        : [...previous, studentId]
    );
  }

  function acceptRequest(studentId) {
    const acceptedStudent = requests.find(
      (student) => student.id === studentId
    );

    if (!acceptedStudent) return;

    setConnections((previous) =>
      previous.some((student) => student.id === studentId)
        ? previous
        : [...previous, acceptedStudent]
    );

    setRequests((previous) =>
      previous.filter((student) => student.id !== studentId)
    );
  }

  function rejectRequest(studentId) {
    setRequests((previous) =>
      previous.filter((student) => student.id !== studentId)
    );
  }

  return (
    <ConnectionContext.Provider
      value={{
        students,
        sentRequests,
        requests,
        connections,
        sendRequest,
        acceptRequest,
        rejectRequest,
      }}
    >
      {children}
    </ConnectionContext.Provider>
  );
}

export function useConnections() {
  return useContext(ConnectionContext);
}
