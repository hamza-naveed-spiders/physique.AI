import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import OnboardingPage from './pages/OnboardingPage';
import Dashboard from './pages/Dashboard';
import BodyScanPage from './pages/BodyScanPage';
import AnalysisPage from './pages/AnalysisPage';
import WorkoutPlanPage from './pages/WorkoutPlanPage';
import ExerciseLibrary from './pages/ExerciseLibrary';
import NutritionPage from './pages/NutritionPage';
import CalorieCalculator from './pages/CalorieCalculator';
import ProgressTracker from './pages/ProgressTracker';
import ChatbotPage from './pages/ChatbotPage';
import ProfilePage from './pages/ProfilePage';

const ProtectedLayout = ({ children }) => (
  <ProtectedRoute>
    <Layout>{children}</Layout>
  </ProtectedRoute>
);

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        <Route path="/body-scan" element={<ProtectedLayout><BodyScanPage /></ProtectedLayout>} />
        <Route path="/analysis" element={<ProtectedLayout><AnalysisPage /></ProtectedLayout>} />
        <Route path="/workout" element={<ProtectedLayout><WorkoutPlanPage /></ProtectedLayout>} />
        <Route path="/exercises" element={<ProtectedLayout><ExerciseLibrary /></ProtectedLayout>} />
        <Route path="/nutrition" element={<ProtectedLayout><NutritionPage /></ProtectedLayout>} />
        <Route path="/calories" element={<ProtectedLayout><CalorieCalculator /></ProtectedLayout>} />
        <Route path="/progress" element={<ProtectedLayout><ProgressTracker /></ProtectedLayout>} />
        <Route path="/chatbot" element={<ProtectedLayout><ChatbotPage /></ProtectedLayout>} />
        <Route path="/profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
