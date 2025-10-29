// routes/AppRoutes.tsx
import SignIn from "../pages/signIn";
import ForgotPassword from "../pages/forgetPassword.tsx";
import AssignFeatures from "../pages/assignFeatures.tsx";
import Layout from "../components/layout/Layout";

import { Routes, Route, Navigate } from "react-router-dom";
import { authService } from "../services/auth";
import type { JSX } from "react";

import UserManagement from "../pages/userManagement/userManagement.tsx";
import DepartmentManagement from "../pages/departmentManagement/departmentManagement.tsx";
import AddUser from "../pages/userManagement/addUser.tsx";
import EditUser from "../pages/userManagement/editUser.tsx";
import JobProfileManagement from "../pages/jobProfileManagement/jobProfileManagement.tsx";
import JobProfileDetail from "../pages/jobProfileManagement/JobProfileDetail";
import CustomizeFeatures from "../pages/userManagement/customizeFeatures.tsx";
import AddJobProfilePage from "../pages/jobProfileManagement/addJobProfile.tsx";
import VacancyManagement from "../pages/vacancyManagement/vacancyManagement.tsx";
import VacancyDetailsPage from "../pages/vacancyManagement/vacancyDetails";
import AssignCVs from "../pages/vacancyManagement/assignCvs.tsx";
import AddVacancyPage from "../pages/vacancyManagement/AddVacancy.tsx";
import CandidateManagement from "../pages/candidateManagement/candidateManagement.tsx";
import UploadApplications from "../pages/candidateManagement/uploadApplications.tsx";
import CandidatesDetails from "../pages/candidateManagement/candidatesDetails.tsx";
import FeedbackForm from "../pages/candidateManagement/feedbackForm.tsx";
import CandidateView from "../pages/candidateManagement/viewCandidate/viewCandidate.tsx";
import Settings from "../pages/settings.tsx";
import Logs from "../pages/logs.tsx";
import Dashboard from "../pages/Dashboards/dashboard.tsx";
import Notifications from "../pages/Notifications.tsx";
import ReportsAnalytics from "../pages/reports_analytics.tsx";
import ViewFeedback from "../pages/candidateManagement/viewCandidate/viewFeedback.tsx";

// Role-based route guard component
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const user = authService.getCurrentUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<SignIn />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />

      {/* Test Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/departments"
        element={
          <ProtectedRoute>
            <Layout>
              <DepartmentManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <Layout>
              <UserManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/addusers"
        element={
          <ProtectedRoute>
            <Layout>
              <div>
                <AddUser />
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/editusers/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <EditUser />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-profile"
        element={
          <ProtectedRoute>
            <Layout>
              <JobProfileManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-profile/addjob-profile"
        element={
          <ProtectedRoute>
            <Layout>
              <AddJobProfilePage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vacancy"
        element={
          <ProtectedRoute>
            <Layout>
              <VacancyManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/vacancy/add"
        element={
          <ProtectedRoute>
            <Layout>
              <AddVacancyPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/vacancy/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <VacancyDetailsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/vacancy/:id/assign-selectors"
        element={
          <ProtectedRoute>
            <Layout>
              <AssignCVs />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates"
        element={
          <ProtectedRoute>
            <Layout>
              <CandidateManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates/upload-applications"
        element={
          <ProtectedRoute>
            <Layout>
              <UploadApplications />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates/candidatesDetails/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <CandidatesDetails />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/candidates/candidatesDetails/:vacancyId/:applicationId"
        element={
          <ProtectedRoute>
            <Layout>
              <CandidateView />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates/candidatesDetails/:vacancyId/:applicationId/feedback"
        element={
          <ProtectedRoute>
            <Layout>
              <FeedbackForm />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidates/candidatesDetails/:vacancyId/:applicationId/view_feedback"
        element={
          <ProtectedRoute>
            <Layout>
              <ViewFeedback />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/candidates/vacancy/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <VacancyDetailsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/system/assignfeatures"
        element={
          <ProtectedRoute>
            <Layout>
              <AssignFeatures />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-profile/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <JobProfileDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/customizefeatures/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <CustomizeFeatures />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/system/logs"
        element={
          <ProtectedRoute>
            <Layout>
              <Logs />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Layout>
              <Notifications />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/system/reports-analytics"
        element={
          <ProtectedRoute>
            <Layout>
              <ReportsAnalytics />
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;