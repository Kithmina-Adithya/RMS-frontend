import React from "react";
import "../styles/signIn.css";
import greetingPic from "../assets/images/signInPage/greeting.jpg";
import orelLogo from "../assets/images/signInPage/rmsLogo.jpg";
import { useNavigate } from "react-router-dom";

const SignIn: React.FC = () => {
    const navigate = useNavigate();
  
  return (
    <div className="signin-container">
      {/* Logo */}
      <img src={orelLogo} alt="OREL RMS" className="h-10 w-20" />
      
      {/* Left Side - Form */}
      <div className="signin-left">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
            Contact Admin
          </h1>
          
          {/* Description */}
          <p className="text-gray-600 text-sm mb-2 leading-relaxed">
            You have to contact system admin to reset your password.
          </p>
          
            {/* Admin Email (clickable) */}
            <p className="text-gray-600 text-sm mb-8">
            <a
              href="mailto:admin@orel.com"
              className="text-blue-600 hover:underline"
            >
              admin@orel.com
            </a>
          </p>
          
          {/* Back to Sign In Button */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors duration-200"
          >
            Back to Sign in
          </button>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="signin-right">
        <img
          src={greetingPic}
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default SignIn;