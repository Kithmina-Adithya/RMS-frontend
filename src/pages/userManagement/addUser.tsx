import React, { useState, useEffect } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";

// Types for API responses
interface Role {
  role_id: number;
  role_name: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface JobRole {
  job_profile_id: number;
  job_profile_title: string;
  designation: string;
  department_id: number;
  experience: string;
  knowledge: string;
  skills: string;
  values: string;
  is_approved: boolean;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
  status:string;
}

const AddUsersContent: React.FC = () => {
  //serve to track unsaved changes
  const { setHasUnsavedChanges } = useUnsavedChangesContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "",
    jobRole: "",
    name: "",
    id: "",
    email: "",
    password: "",
  });

  const initialFormState = {
    role: "",
    jobRole: "",
    name: "",
    id: "",
    email: "",
    password: "",
  };

  const hasChanges = () =>
    JSON.stringify(formData) !== JSON.stringify(initialFormState);

  useEffect(() => {
    setHasUnsavedChanges(hasChanges());
    return () => setHasUnsavedChanges(false);
  }, [formData, setHasUnsavedChanges]);

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showNotification, setShowNotification] = useState(false);

  const [errorNotification, setErrorNotification] = useState<string | null>(
    null
  );

  // States for dropdown data
  const [roles, setRoles] = useState<Role[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingJobRoles, setLoadingJobRoles] = useState(true);

  // Fetch roles from API
  const fetchRoles = async () => {
    try {
      setLoadingRoles(true);

      const token = localStorage.getItem("authToken");

      const response = await api.get("/roles/active", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status !== 200) {
        throw new Error("Failed to fetch roles");
      }
      console.log("Roles fetched:", response.data.data);
      setRoles(response.data.data || []);
    } catch (error) {
      console.error("Error fetching roles:", error);
      // You can set an error state here if needed
      setErrors((prev) => ({ ...prev, roles: "Failed to load roles" }));
    } finally {
      setLoadingRoles(false);
    }
  };

  // Fetch job roles from API
  const fetchJobRoles = async () => {
    try {
      setLoadingJobRoles(true);
  
      const token = localStorage.getItem("authToken");
  
      const response = await api.get("/job-profiles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      if (response.status !== 200) {
        throw new Error("Failed to fetch job roles");
      }
  
      const allJobRoles = response.data.data || [];
  
      // ✅ Filter only active job profiles
      const activeJobRoles = allJobRoles.filter(
        (role: JobRole) => role.status?.toLowerCase() === "active"
      );
  
      console.log("Active Job Roles:", activeJobRoles);
      setJobRoles(activeJobRoles);
    } catch (error) {
      console.error("Error fetching job roles:", error);
      setErrors((prev) => ({ ...prev, jobRoles: "Failed to load job roles" }));
    } finally {
      setLoadingJobRoles(false);
    }
  };
  

  // Fetch data on component mount
  useEffect(() => {
    fetchRoles();
    fetchJobRoles();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.role) newErrors.role = "Role is required";
    if (!formData.jobRole) newErrors.jobRole = "Job Role is required";
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.id.trim()) newErrors.id = "ID is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (validateForm()) {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          alert("User not logged in");
          return;
        }

        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          alert("No logged-in user found");
          return;
        }
        const loggedInUser = JSON.parse(storedUser);
        const performedByUserId = loggedInUser.id;

        const payload = {
          id: Number(formData.id),
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role_id: Number(formData.role),
          job_profile_id: Number(formData.jobRole),
          is_active: true,
          performedByUserId: performedByUserId,
          profile_picture_url: "https://example.com/profile.jpg",
        };

        const response = await api.post("/users", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log("User created:", response.data);

        setHasUnsavedChanges(false); // reset unsaved changes tracker
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          navigate("/users");
        }, 1500);

        // Reset form
        setFormData({
          role: "",
          jobRole: "",
          name: "",
          id: "",
          email: "",
          password: "",
        });

        setFormData(initialFormState);
      } catch (error: any) {
        console.error("Error creating user:", error);
        const message =
          error.response?.data?.message ||
          "Failed to create user. Please try again.";

        setErrorNotification(message); // show in red notification
        setTimeout(() => setErrorNotification(null), 3000);
      }
    }
  };

  // NEW FUNCTION ADDED:

  const handleCancel = () => {
    setFormData({
      role: "",
      jobRole: "",
      name: "",
      id: "",
      email: "",
      password: "",
    });
    setHasUnsavedChanges(false);
    setFormData(initialFormState);
    setErrors({});
    navigate("/users");
  };

  return (
    <div className="flex-1 min-h-screen bg-white p-6 rounded-lg shadow">
      {/* Success Notification */}
      {showNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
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
              </div>
            </div>
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">
                Add new user successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Animation CSS */}
      <style>{`
  @keyframes slideInOut {
    0% { transform: translateY(-100%); opacity: 0; }
    10% { transform: translateY(0); opacity: 1; }
    90% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(-100%); opacity: 0; }
  }
`}</style>

      {errorNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11h2v4h-2V7zm0 6h2v2h-2v-2z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">
                {errorNotification}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Users</h1>
        <p className="text-gray-600">
          Seamlessly add new users to your platform. Simplify onboarding, assign
          roles, and ensure smooth access management for a secure and efficient
          system.
        </p>
      </div>

      {/* Form */}
      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 gap-6">
          {/* Role Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.role}
                onChange={(e) => handleInputChange("role", e.target.value)}
                disabled={loadingRoles}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.role ? "border-red-500" : "border-gray-300"
                } ${loadingRoles ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <option value="">
                  {loadingRoles ? "Loading roles..." : "Select Role"}
                </option>
                {roles.map((role) => (
                  <option key={role.role_id} value={role.role_id}>
                    {role.role_name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.role && (
              <p className="text-red-500 text-sm mt-1">{errors.role}</p>
            )}
            {errors.roles && (
              <p className="text-red-500 text-sm mt-1">{errors.roles}</p>
            )}
          </div>

          {/* Job Role Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Profile <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.jobRole}
                onChange={(e) => handleInputChange("jobRole", e.target.value)}
                disabled={loadingJobRoles}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.jobRole ? "border-red-500" : "border-gray-300"
                } ${loadingJobRoles ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <option value="">
                  {loadingJobRoles ? "Loading job roles..." : "Select Job Role"}
                </option>
                {jobRoles.map((jobRole) => (
                  <option
                    key={jobRole.job_profile_id}
                    value={jobRole.job_profile_id}
                  >
                    {jobRole.job_profile_title}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.jobRole && (
              <p className="text-red-500 text-sm mt-1">{errors.jobRole}</p>
            )}
            {errors.jobRoles && (
              <p className="text-red-500 text-sm mt-1">{errors.jobRoles}</p>
            )}
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Enter user name"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* ID Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee No:  <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.id}
              onChange={(e) => handleInputChange("id", e.target.value)}
              placeholder="Enter user employee no:"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.id ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.id && (
              <p className="text-red-500 text-sm mt-1">{errors.id}</p>
            )}
          </div>

          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              placeholder="user@orelit.com"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                placeholder="*****************"
                className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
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

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddUsersContent;
