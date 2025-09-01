import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import "../styles/signIn.css";
import axios from "axios";
import greetingPic from "../assets/images/signInPage/greeting.jpg";
import orelLogo from "../assets/images/signInPage/rmsLogo.jpg";
import { useNavigate } from "react-router-dom";

const SignIn: React.FC = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [apiError, setApiError] = useState("");
  const [isInvalidCredentials, setIsInvalidCredentials] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
    if (apiError) {
      setApiError("");
    }
    if (isInvalidCredentials) {
      setIsInvalidCredentials(false);
    }
  };

  const validateForm = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Please fill out an email address";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    // Password validation
    if (!formData.password.trim()) {
      newErrors.password = "Please fill out Password";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    // Clear any previous API errors
    setApiError("");
    setIsInvalidCredentials(false);

    // Validate form first
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Make API call using Axios
      const response = await axios.post(
        "http://localhost:4000/api/v1/auth/login",
        {
          email: formData.email,
          password: formData.password,
        }
      );

      // Handle successful response
      console.log("Login successful:", response.data);
      console.log("Token:", response.data.data.token);

      if (response.data.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
      }

      // Store authentication token
      if (response.data.data.token) {
        localStorage.setItem("authToken", response.data.data.token);
      }

      // Store user information
      if (response.data.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
      }

      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      // Handle different types of errors
      if (axios.isAxiosError(error)) {
        // Server responded with error status
        if (error.response) {
          if (error.response.status === 401 || error.response.status === 403) {
            setIsInvalidCredentials(true);
          } else {
            const errorMessage = error.response.data?.message || "Login failed";
            setApiError(errorMessage);
          }
        }
        // Other axios errors
        else {
          setApiError("An unexpected error occurred. Please try again.");
        }
      } else {
        // Non-axios errors
        setApiError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="signin-container">
      {/* Logo */}
      <img src={orelLogo} alt="OREL RMS" className="h-10 w-20" />
      {/* Left Side - Form */}
      <div className="signin-left">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          {/* Conditional Title and Message */}
          {isInvalidCredentials ? (
            <>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Oops !</h1>
              <p className="text-gray-600 text-sm mb-6">
                The email or password you entered is not correct. Please try
                again.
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

          {/* General API Error Display (for non-authentication errors) */}
          {apiError && !isInvalidCredentials && (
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
              required
              value={formData.email}
              onChange={handleInputChange}
              placeholder="user@orel.com"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors ${
                errors.email || isInvalidCredentials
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
                required
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••••••"
                className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors ${
                  errors.password || isInvalidCredentials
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

          {/* Invalid Credentials Error Message */}
          {isInvalidCredentials && (
            <div className="mb-4">
              <p className="text-red-500 text-sm">Invalid Email or Password</p>
            </div>
          )}

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-end mb-6">
            <button
              type="button"
              onClick={() => navigate("/forgotPassword")}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium bg-transparent border-none cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          {/* Sign In Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Signing In..." : "Sign In"}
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
