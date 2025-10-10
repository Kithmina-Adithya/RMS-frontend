import React, { useState,useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import "../styles/signIn.css";
import axios from "axios";
import greetingPic from "../assets/images/signInPage/greeting.jpg";
import orelLogo from "../assets/images/signInPage/rmsLogo.jpg";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const SignIn: React.FC = () => {
  const [formData, setFormData] = useState({ email: "", password: "" }); // Form state management
  const [showPassword, setShowPassword] = useState(false);// User login credentials
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [apiError, setApiError] = useState("");
  const [isInvalidCredentials, setIsInvalidCredentials] = useState(false);
  const [isInactiveUser, setIsInactiveUser] = useState(false);
  const navigate = useNavigate();

  //Add Enter key event listener
  useEffect(()=>{
    const handleKeyPress = (event: KeyboardEvent) => {
      if(event.key === 'Enter'){
        handleSubmit();
      }
    };
    document.addEventListener('keydown',handleKeyPress);
    return () => {
      document.removeEventListener('keydown',handleKeyPress);
    };
  },[formData]);

  // Handle input changes and clear relevant error states
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof typeof errors])
      setErrors((prev) => ({ ...prev, [name]: "" }));
    if (apiError) setApiError("");
    if (isInvalidCredentials) setIsInvalidCredentials(false);
    if (isInactiveUser) setIsInactiveUser(false);
  };

  // Validate form inputs before submission
  const validateForm = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!formData.email.trim()) {
      newErrors.email = "Please fill out an email address";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    if (!formData.password.trim()) {
      newErrors.password = "Please fill out Password";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Handle form submission and authentication process
  const handleSubmit = async () => {
    setApiError("");
    setIsInvalidCredentials(false);
    setIsInactiveUser(false);

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const response = await api.post(
        "/auth/login",
        formData
      );

      const user = response.data?.data?.user;
      const token = response.data?.data?.token;

      if (!user || user.is_active === false) {
        // User not found OR inactive
        setIsInactiveUser(true);
        return;
      }

      // Successful login
      localStorage.setItem("user", JSON.stringify(user));
      console.log("User data stored:", user);
      if (token) localStorage.setItem("authToken", token);
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Login error:", error);

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || "Login failed";

        if (status === 401) {
          setIsInvalidCredentials(true);
        } else if (status === 403 || status === 404) {
          setIsInactiveUser(true);
        } else {
          setApiError(message);
        }
      } else {
        setApiError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signin-container">
      <img src={orelLogo} alt="OREL RMS" className="h-10 w-20" />

      <div className="signin-left">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          {/* Conditional Messages */}
          {isInvalidCredentials ? (
            <>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Oops !</h1>
              <p className="text-gray-600 text-sm mb-6">
                The email or password you entered is not correct. Please try
                again.
              </p>
            </>
          ) : isInactiveUser ? (
            <>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Access Denied
              </h1>
              <p className="text-red-600 text-sm mb-6">
                User not found in the system. Please contact your administrator
                for access.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-800">
                Welcome back!
              </h1>
              <p className="text-gray-600 text-sm mb-6">
                Enter your details to access your account
              </p>
            </>
          )}

          {/* API Errors */}
          {apiError && !isInvalidCredentials && !isInactiveUser && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {apiError}
            </div>
          )}

          {/* Email Field */}
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="user@orel.com"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors ${
                errors.email || isInvalidCredentials || isInactiveUser
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-gray-300"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="mb-4">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••••••"
                className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors ${
                  errors.password || isInvalidCredentials || isInactiveUser
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {isInvalidCredentials && (
            <div className="mb-4">
              <p className="text-red-500 text-sm">Invalid Email or Password</p>
            </div>
          )}

          {/* Forgot Password */}
          <div className="flex items-center justify-end mb-6">
            <button
              type="button"
              onClick={() => navigate("/forgotPassword")}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium bg-transparent border-none cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          {/* Sign In */}
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </div>
      </div>

      {/* Right Side Image */}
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
