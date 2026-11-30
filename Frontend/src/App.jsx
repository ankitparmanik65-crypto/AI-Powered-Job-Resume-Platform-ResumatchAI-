import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { ThemeProvider } from "./context/ThemeContext";

// Components
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import LoadingSpinner from "./components/common/LoadingSpinner";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Dashboard from "./pages/Dashboard";
import ResumeUpload from "./pages/ResumeUpload";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import SavedJobs from "./pages/SavedJobs";
import Profile from "./pages/Profile";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import MyApplications from "./pages/MyApplications";
import Analytics from "./pages/Analytics";
import InterviewPrep from "./pages/InterviewPrep";
import CoverLetter from "./pages/CoverLetter";
import Updates from "./pages/Updates";

import "./App.css";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <LoadingSpinner text="Authenticating..." size="large" />;
  if (!isAuthenticated) return <Navigate to="/login" />;
  return children;
};

const RecruiterRoute = ({ children }) => {
  const { isAuthenticated, loading, isRecruiter } = useAuth();

  if (loading) return <LoadingSpinner text="Authenticating..." size="large" />;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!isRecruiter) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <SocketProvider>
            <div className="app">
              <Navbar />
              <main className="main-content">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  {/* Protected Routes */}
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/resume"
                    element={
                      <ProtectedRoute>
                        <ResumeUpload />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/jobs"
                    element={
                      <ProtectedRoute>
                        <Jobs />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/jobs/:id"
                    element={
                      <ProtectedRoute>
                        <JobDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/saved"
                    element={
                      <ProtectedRoute>
                        <SavedJobs />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/applications"
                    element={
                      <ProtectedRoute>
                        <MyApplications />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute>
                        <Analytics />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interview-prep"
                    element={
                      <ProtectedRoute>
                        <InterviewPrep />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cover-letter"
                    element={
                      <ProtectedRoute>
                        <CoverLetter />
                      </ProtectedRoute>
                    }
                  />

                  {/* Recruiter Routes */}
                  <Route
                    path="/recruiter/dashboard"
                    element={
                      <RecruiterRoute>
                        <RecruiterDashboard />
                      </RecruiterRoute>
                    }
                  />
                  <Route
                    path="/post-job"
                    element={
                      <RecruiterRoute>
                        <PostJob />
                      </RecruiterRoute>
                    }
                  />
                  <Route
                    path="/edit-job/:id"
                    element={
                      <RecruiterRoute>
                        <EditJob />
                      </RecruiterRoute>
                    }
                  />
                  <Route
                    path="/updates"
                    element={
                      <ProtectedRoute>
                        <Updates />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </main>
              <Footer />
              <Toaster position="top-right" />
            </div>
          </SocketProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
