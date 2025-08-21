// routes/AppRoutes.tsx
import { Routes, Route } from "react-router-dom";
import SignIn from "../pages/signIn";


function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<SignIn />} />
      
    </Routes>
  );
}

export default AppRoutes;
