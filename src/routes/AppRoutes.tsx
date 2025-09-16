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
import CustomizeFeatures from "../pages/userManagement/customizeFeatures.tsx"

// Role-based route guard component
const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles: string[];
}) => {
  const user = authService.getCurrentUser();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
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
      <Route path="/dashboard" element={<Layout><div>Dashboard Content</div></Layout>} />
      <Route path="/departments" element={<Layout><DepartmentManagement/></Layout>} />
      <Route path="/users" element={<Layout><UserManagement/></Layout>} />
      <Route path="/users/addusers" element={<Layout><div><AddUser/></div></Layout>} />
      <Route path="/users/editusers/:id" element={<Layout><EditUser/></Layout>} />
      <Route path="/job-profile" element={<Layout><JobProfileManagement/></Layout>} />
      <Route path="/candidates" element={<Layout><div>Candidates Content</div></Layout>} />
      <Route path="/system/assignfeatures" element={<Layout><AssignFeatures/></Layout>} />
      <Route path="/job-profile/:id" element={ <Layout><JobProfileDetail /></Layout>} />
      <Route path="/users/customizefeatures/:id" element={<Layout><CustomizeFeatures/></Layout>} />


      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={["admin", "hr", "department_head", "department_user"]}
          >
            <Layout>
              <div>Dashboard </div>
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin Only Routes */}
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout>
            <div>User Management</div>
            </Layout>
          </ProtectedRoute>
        }
      />
<Route
        path="/system/assignfeatures"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout>
            <AssignFeatures/>
            </Layout>
          </ProtectedRoute>
        }
      />


      {/* Admin and HR Routes */}
      <Route
        path="/job-profile"
        element={
          <ProtectedRoute allowedRoles={["admin", "hr"]}>
            <Layout>
              <div>Job Profile Management</div>
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Other protected routes... */}
    </Routes>
  );
}

export default AppRoutes;
