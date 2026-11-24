import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Bulk from "./pages/Bulk";
import Result from "./pages/Result";
import History from "./pages/History";

import HowItWorksPage from "./pages/public/HowItWorksPage";
import PrivacyPage from "./pages/public/PrivacyPage";
import EmployerConfirmPage from "./pages/public/EmployerConfirmPage";
import CandidateRespondPage from "./pages/public/CandidateRespondPage";
import NotFoundPage from "./pages/public/NotFoundPage";

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/confirm/:token" element={<EmployerConfirmPage />} />
      <Route path="/respond/:token" element={<CandidateRespondPage />} />

      {/* Authenticated Protected Pages with AppShell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/dashboard" element={<Navigate to="/upload" replace />} />
          <Route path="/bulk" element={<Bulk />} />
          <Route path="/history" element={<History />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/result/:id/:section" element={<Result />} />
          <Route path="/resume/:id" element={<Result />} />
        </Route>
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
