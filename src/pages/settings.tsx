import React, { useState, useEffect } from "react";
import { Lock, Eye, EyeOff, User } from "lucide-react";
import api from "../services/api";

// Profile data type
type UserProfile = {
  userId: string;
  name: string;
  email: string;
  department: string;
  jobProfile: string;
  profilePicture: string;
};

const ProfileManagement: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    userId: "USR-2024-001",
    name: "John Doe",
    email: "john.doe@company.com",
    department: "Engineering",
    jobProfile: "Senior Developer",
    profilePicture: "",
  });

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordValidations, setPasswordValidations] = useState<
    { message: string; status: "green" | "red" | "grey" }[]
  >([]);

  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">(
    "success"
  );
  const [previewImage, setPreviewImage] = useState<string>("");

  // Load user profile from localStorage or API
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // Get user info and token from localStorage
        const userData = JSON.parse(localStorage.getItem("user") || "{}");
        const userId = userData.id || userData.userId;
        const token = localStorage.getItem("authToken");

        if (!userId) {
          console.error("User ID not found in local storage.");
          return;
        }

        if (!token) {
          console.error("Access token missing.");
          return;
        }

        // Fetch the specific user with authorization
        const response = await api.get(`/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Handle response data properly
        if (response.data?.success && response.data.data) {
          const user = response.data.data;

          setProfile({
            userId: user.id || user.userId || "",
            name: user.name || "",
            email: user.email || "",
            department: user.department_name || "",
            jobProfile: user.job_profile_name || "",
            profilePicture: user.profile_picture_url || "",
          });

          setPreviewImage(user.profile_picture_url || "");
        } else {
          console.error("Invalid API response:", response.data);
        }
      } catch (error: any) {
        console.error("Error fetching user profile:", error);
      }
    };

    fetchUserProfile();
  }, []);

  // Handle profile picture upload
  const handleProfilePictureChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showNotificationMessage("File size must be less than 5MB", "error");
        return;
      }

      // Validate file type
      if (!file.type.startsWith("image/")) {
        showNotificationMessage("Please upload an image file", "error");
        return;
      }

      // Create preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload the actual file (not base64)
      uploadProfilePicture(file);
    }
  };

  // Upload profile picture to API
  const uploadProfilePicture = async (file: File) => {
    try {
      // Get userId and token
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = userData.id || userData.userId;
      const token = localStorage.getItem("authToken");

      if (!userId || !token) {
        showNotificationMessage("Authentication required", "error");
        return;
      }

      // Create FormData for file upload
      const formData = new FormData();
      formData.append("profilePicture", file);

      // Upload to API
      const response = await api.post(
        `/users/${userId}/profilePicture`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data?.success) {
        // Update preview with the returned URL from server
        const profilePictureUrl = response.data.data?.profile_picture_url || "";

        if (profilePictureUrl) {
          setProfile((prev) => ({
            ...prev,
            profilePicture: profilePictureUrl,
          }));
        }

        showNotificationMessage(
          "Profile picture updated successfully!",
          "success"
        );

        // Update localStorage
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          user.profilePicture = profilePictureUrl;
          localStorage.setItem("user", JSON.stringify(user));
        }
      } else {
        showNotificationMessage(
          response.data?.message || "Failed to update profile picture",
          "error"
        );
      }
    } catch (error: any) {
      console.error("Error uploading profile picture:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to update profile picture";
      showNotificationMessage(errorMessage, "error");
    }
  };

  // Get password validations
  const getPasswordValidations = (password: string): { message: string; status: "green" | "red" | "grey" }[] => {
    const validations = [
      {
        message: "Password must be at least 8 characters long",
        status: (password.length >= 8 ? "green" : password.length > 0 ? "red" : "grey") as "green" | "red" | "grey",
      },
      {
        message: "Password must contain at least one uppercase letter",
        status: (/[A-Z]/.test(password) ? "green" : password.length > 0 ? "red" : "grey") as "green" | "red" | "grey",
      },
      {
        message: "Password must contain at least one lowercase letter",
        status: (/[a-z]/.test(password) ? "green" : password.length > 0 ? "red" : "grey") as "green" | "red" | "grey",
      },
      {
        message: "Password must contain at least one number",
        status: (/[0-9]/.test(password) ? "green" : password.length > 0 ? "red" : "grey") as "green" | "red" | "grey",
      },
      {
        message: "Password must contain at least one special character (!@#$%^&*)",
        status: (/[!@#$%^&*]/.test(password) ? "green" : password.length > 0 ? "red" : "grey") as "green" | "red" | "grey",
      },
    ];
    return validations;
  };

  // Validate password
  const validatePassword = (password: string): string => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    if (!/[A-Z]/.test(password)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/[a-z]/.test(password)) {
      return "Password must contain at least one lowercase letter";
    }
    if (!/[0-9]/.test(password)) {
      return "Password must contain at least one number";
    }
    if (!/[!@#$%^&*]/.test(password)) {
      return "Password must contain at least one special character (!@#$%^&*)";
    }
    return "";
  };

  // Handle password change
  const handlePasswordChange = async () => {
    // Reset errors
    setPasswordErrors({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    let hasError = false;

    // Validate current password
    if (!passwordData.currentPassword) {
      setPasswordErrors((prev) => ({
        ...prev,
        currentPassword: "Current password is required",
      }));
      hasError = true;
    }

    // Validate new password
    const passwordError = validatePassword(passwordData.newPassword);
    if (passwordError) {
      setPasswordErrors((prev) => ({
        ...prev,
        newPassword: passwordError,
      }));
      hasError = true;
    }

    // Validate confirm password
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordErrors((prev) => ({
        ...prev,
        confirmPassword: "Passwords do not match",
      }));
      hasError = true;
    }

    if (hasError) return;

    try {
      // Get userId and token from localStorage
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = userData.id || userData.userId;
      const token = localStorage.getItem("authToken");

      if (!userId) {
        showNotificationMessage("User not found in local storage!", "error");
        return;
      }

      if (!token) {
        showNotificationMessage(
          "Access token not found. Please log in again.",
          "error"
        );
        return;
      }

      // Call backend using your api service (base URL already handled)
      const response = await api.post(
        "/users/ChangePassword",
        {
          userId,
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Handle success
      if (response.data && response.data.success) {
        showNotificationMessage("Password changed successfully!", "success");

        setShowChangePassword(false);
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });

        // Optional logout for security
        // localStorage.clear();
        // window.location.href = "/login";
      } else {
        showNotificationMessage(
          response.data?.message || "Failed to change password",
          "error"
        );
      }
    } catch (error: any) {
      console.error("Error changing password:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to change password. Please try again.";
      showNotificationMessage(errorMessage, "error");
    }
  };

  // Show notification helper
  const showNotificationMessage = (
    message: string,
    type: "success" | "error"
  ) => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Notification */}
      {showNotification && (
        <>
          <div
            className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
            style={{
              animation: "slideInOut 3s forwards",
            }}
          >
            <div
              className={`${notificationType === "success"
                ? "bg-green-100 border-green-500"
                : "bg-red-100 border-red-500"
                } border-l-4 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded`}
            >
              <div className="flex-shrink-0">
                <div
                  className={`w-6 h-6 ${notificationType === "success"
                    ? "bg-green-500"
                    : "bg-red-500"
                    } rounded-full flex items-center justify-center`}
                >
                  {notificationType === "success" ? (
                    <svg
                      className="w-4 h-4 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-white text-sm font-bold">✕</span>
                  )}
                </div>
              </div>
              <div className="flex-1">
                <p
                  className={`${notificationType === "success"
                    ? "text-green-800"
                    : "text-red-800"
                    } font-medium text-sm`}
                >
                  {notificationMessage}
                </p>
              </div>
            </div>
          </div>

          <style>{`
            @keyframes slideInOut {
              0% { transform: translateY(-100%); opacity: 0; }
              10% { transform: translateY(0); opacity: 1; }
              90% { transform: translateY(0); opacity: 1; }
              100% { transform: translateY(-100%); opacity: 0; }
            }
          `}</style>
        </>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {profile.name || "Profile Management"}
        </h1>

        <p className="text-gray-600">
          Manage your personal information and account settings
        </p>
      </div>

      <div className="px-6">
        {/* Profile Picture Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Profile Picture
          </h2>
          <div className="flex items-center space-x-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {previewImage ? (
                  <img
                    src={previewImage || profile.profilePicture}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-gray-400" />
                )}
              </div>
              <label
                htmlFor="profile-upload"
                className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200"
              >
                <svg
                  className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                <input
                  id="profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User ID
              </label>
              <input
                type="text"
                value={profile.userId}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={profile.name}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department
              </label>
              <input
                type="text"
                value={profile.department}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Profile
              </label>
              <input
                type="text"
                value={profile.jobProfile}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Security Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Security</h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage your password and security settings
              </p>
            </div>
            {!showChangePassword && (
              <button
                onClick={() => {
                  setShowChangePassword(true);
                  setPasswordValidations(getPasswordValidations(""));
                }}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>Change Password</span>
              </button>
            )}
          </div>

          {showChangePassword && (
            <div className="border-t pt-4 mt-4">
              <div className="space-y-4">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordData.currentPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({
                          ...prev,
                          currentPassword: e.target.value,
                        }))
                      }
                      className={`w-full px-4 py-2 border ${passwordErrors.currentPassword
                        ? "border-red-500"
                        : "border-gray-300"
                        } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-10`}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showCurrentPassword ? (
                        <Eye className="w-5 h-5" />
                      ) : (
                        <EyeOff className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="mt-1 text-sm text-red-500">
                      {passwordErrors.currentPassword}
                    </p>
                  )}
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordData.newPassword}
                      onChange={(e) => {
                        const newPassword = e.target.value;
                        setPasswordData((prev) => ({
                          ...prev,
                          newPassword,
                        }));
                        setPasswordValidations(getPasswordValidations(newPassword));
                      }}
                      className={`w-full px-4 py-2 border ${passwordErrors.newPassword
                        ? "border-red-500"
                        : "border-gray-300"
                        } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-10`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showNewPassword ? (
                        <Eye className="w-5 h-5" />
                      ) : (
                        <EyeOff className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }))
                      }
                      className={`w-full px-4 py-2 border ${passwordErrors.confirmPassword
                        ? "border-red-500"
                        : "border-gray-300"
                        } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none pr-10`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? (
                        <Eye className="w-5 h-5" />
                      ) : (
                        <EyeOff className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {passwordValidations.length > 0 && (
                    <div className="mt-4 space-y-1">
                      {passwordValidations.map((validation, index) => (
                        <p
                          key={index}
                          className={`text-sm ${validation.status === "green"
                            ? "text-green-600"
                            : validation.status === "red"
                              ? "text-red-600"
                              : "text-gray-600"
                            }`}
                        >
                          {validation.message}
                        </p>
                      ))}
                    </div>
                  )}
                  {passwordErrors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-500">
                      {passwordErrors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setShowChangePassword(false);
                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });
                      setPasswordErrors({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
                  >
                    Update Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileManagement;
