// routes/AppRoutes.tsx
import { Routes, Route } from "react-router-dom";
import SignIn from "../pages/signIn";
import ForgotPassword from "../pages/forgetPassword.tsx";


function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<SignIn />} />
      <Route path="/forgotPassword" element={<ForgotPassword />} />
      
    </Routes>
  );
}

export default AppRoutes;
