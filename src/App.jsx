import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Shared Layout Components (kept eager so navigation shell renders immediately)
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Lazy-loaded Page Components (split into separate JS chunks)
const Landing = lazy(() => import('./pages/Landing/Landing'));
const SignIn = lazy(() => import('./pages/Auth/SignIn'));
const SignUp = lazy(() => import('./pages/Auth/SignUp'));
const Profile = lazy(() => import('./pages/Profile/Profile'));
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Jobs = lazy(() => import('./pages/Jobs/Jobs'));
const JobDetail = lazy(() => import('./pages/Jobs/JobDetail'));
const Tracker = lazy(() => import('./pages/Tracker/Tracker'));
const InterviewPrep = lazy(() => import('./pages/InterviewPrep/InterviewPrep'));
const CompanyQuestions = lazy(() => import('./pages/InterviewPrep/CompanyQuestions'));
const DsaSheet = lazy(() => import('./pages/InterviewPrep/DsaSheet'));
const ResourceLinks = lazy(() => import('./pages/InterviewPrep/ResourceLinks'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

// Full-page Suspense spinner shown while a lazy route chunk is loading
function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader-spinner" />
      <span>Loading page...</span>
    </div>
  );
}

function AppContent() {
  return (
    <>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            {/* Protected Routes (Require mock auth login) */}
            <Route
              path="/interview-prep"
              element={
                <ProtectedRoute>
                  <InterviewPrep />
                </ProtectedRoute>
              }
            >
              {/* Redirect /interview-prep to /interview-prep/questions */}
              <Route index element={<Navigate to="questions" replace />} />
              <Route path="questions" element={<CompanyQuestions />} />
              <Route path="dsa" element={<DsaSheet />} />
              <Route path="resources" element={<ResourceLinks />} />
            </Route>
            <Route
              path="/prep"
              element={<Navigate to="/interview-prep/questions" replace />}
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
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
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
              path="/jobs/:jobId"
              element={
                <ProtectedRoute>
                  <JobDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tracker"
              element={
                <ProtectedRoute>
                  <Tracker />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

/**
 * App Component
 * Top-level application router setup wrapped with AuthProvider.
 */
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
