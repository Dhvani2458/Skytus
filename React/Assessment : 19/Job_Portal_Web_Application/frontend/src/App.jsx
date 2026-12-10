import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import AllJobs from './pages/AllJobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Register from './pages/Register';

// Job Seeker Pages
import JobSeekerDashboard from './pages/JobSeekerDashboard';
import JobSeekerProfile from './pages/JobSeekerProfile';
import MyApplications from './pages/MyApplications';
import SavedJobs from './pages/SavedJobs';

// Employer Pages
import EmployerDashboard from './pages/EmployerDashboard';
import EmployerProfile from './pages/EmployerProfile';
import PostJob from './pages/PostJob';
import ManageJobs from './pages/ManageJobs';
import ViewApplicants from './pages/ViewApplicants';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import JobManagement from './pages/JobManagement';
import ApplicationManagement from './pages/ApplicationManagement';

// 404
import NotFound from './pages/NotFound';

// Scroll to top on navigation
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/jobs" element={<AllJobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Job Seeker Protected Routes */}
              <Route
                path="/job-seeker/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['job_seeker']}>
                    <JobSeekerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/job-seeker/profile"
                element={
                  <ProtectedRoute allowedRoles={['job_seeker']}>
                    <JobSeekerProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/job-seeker/applications"
                element={
                  <ProtectedRoute allowedRoles={['job_seeker']}>
                    <MyApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/job-seeker/saved-jobs"
                element={
                  <ProtectedRoute allowedRoles={['job_seeker']}>
                    <SavedJobs />
                  </ProtectedRoute>
                }
              />

              {/* Employer Protected Routes */}
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/profile"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/post-job"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <PostJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/manage-jobs"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <ManageJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/applicants"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <ViewApplicants />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/jobs"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <JobManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/applications"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ApplicationManagement />
                  </ProtectedRoute>
                }
              />

              {/* 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
