
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConnectionProvider } from "./context/ConnectionContext";

import Home from "./pages/home";
import Login from "./pages/login";
import Signup from "./pages/signup";
import Profile from "./pages/profile";
import Discover from "./pages/discover";
import Requests from "./pages/requests";
import Connections from "./pages/connections";
import StudentProfile from "./pages/studentProfile";
import ProtectedRoute from "./components/ProtectedRoute";
import Chat from "./pages/chat";
function App() {
  return (
    <ConnectionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />

          <Route path="/discover" element={
            <ProtectedRoute><Discover /></ProtectedRoute>
          } />

          <Route path="/requests" element={
            <ProtectedRoute><Requests /></ProtectedRoute>
          } />

          <Route path="/connections" element={
            <ProtectedRoute><Connections /></ProtectedRoute>
          } />

          <Route path="/student/:id" element={
            <ProtectedRoute><StudentProfile /></ProtectedRoute>
          } />

          <Route path="/chat" element={
            <ProtectedRoute><Chat /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </ConnectionProvider>
  );
}

export default App;
