import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

interface Role {
  role_id: number;
  role_name: string;
}

interface JobRole {
  job_profile_id: number;
  job_title: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role_id: number;
  job_profile_id: number;
  phone?: string;
  password?: string;
  profile_picture_url?: string;
  is_active?: boolean;
}

const EditUsersContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = location.state as User | undefined;

  const [formData, setFormData] = useState({
    role: 0,
    jobRole: 0,
    name: "",
  });

  const [originalData, setOriginalData] = useState<User | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Initialize form
  useEffect(() => {
    if (user) {
      setOriginalData(user);
      setFormData({
        role: user.role_id,
        jobRole: user.job_profile_id,
        name: user.name,
      });
    }
  }, [user]);

  // Fetch roles
  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get(
        "http://localhost:4000/api/v1/roles/active",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) setRoles(res.data.data);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };

  // Fetch job roles
  const fetchJobRoles = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.get("http://localhost:4000/api/v1/job-profiles", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) setJobRoles(res.data.data);
    } catch (err) {
      console.error("Error fetching job roles:", err);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchJobRoles();
  }, []);

  const handleInputChange = (field: string, value: number | string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.role) newErrors.role = "Role is required";
    if (!formData.jobRole) newErrors.jobRole = "Job Role is required";
    if (!formData.name.trim()) newErrors.name = "Name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasChanges = () => {
    if (!originalData) return false;
    return (
      formData.role !== originalData.role_id ||
      formData.jobRole !== originalData.job_profile_id ||
      formData.name !== originalData.name
    );
  };

  const handleSave = async () => {
    if (validateForm() && originalData) {
      try {
        setSaving(true);
        const token = localStorage.getItem("authToken");
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          setErrors((prev) => ({ ...prev, save: "No logged-in user found" }));
          return;
        }
        const loggedInUser = JSON.parse(storedUser);
        const performedByUserId = loggedInUser.id;

        // Full payload as required by API
        const payload = {
          id: originalData.id,
          name: formData.name,
          email: originalData.email,
          password: originalData.password,  // now available
          phone: originalData.phone,
          profile_picture_url: originalData.profile_picture_url,
          is_active: originalData.is_active,
          role_id: formData.role,
          job_profile_id: formData.jobRole,
          performedByUserId,
        };
        

        const res = await axios.put(
          `http://localhost:4000/api/v1/users/${originalData.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          alert("User updated successfully!");
          navigate("/users");
        } else {
          setErrors((prev) => ({
            ...prev,
            save: res.data.message || "Failed to update user",
          }));
        }
      } catch (err) {
        console.error("Error updating user:", err);
        setErrors((prev) => ({ ...prev, save: "Failed to update user" }));
      } finally {
        setSaving(false);
      }
    }
  };

  const handleCancel = () => navigate("/users");

  if (!user) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <p className="text-gray-600">No user data found. Please go back.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit User</h1>
        <p className="text-gray-600">Update user details below.</p>
      </div>

      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 gap-6">
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={originalData?.email || ""}
              readOnly
              disabled
              className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <div className="relative">
              <select
                value={formData.role}
                onChange={(e) =>
                  handleInputChange("role", Number(e.target.value))
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.role ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value={0}>Select Role</option>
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
          </div>

          {/* Job Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Role
            </label>
            <div className="relative">
              <select
                value={formData.jobRole}
                onChange={(e) =>
                  handleInputChange("jobRole", Number(e.target.value))
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.jobRole ? "border-red-500" : "border-gray-300"
                }`}
              >
                <option value={0}>Select Job Role</option>
                {jobRoles.map((job) => (
                  <option key={job.job_profile_id} value={job.job_profile_id}>
                    {job.job_title}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.jobRole && (
              <p className="text-red-500 text-sm mt-1">{errors.jobRole}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            {errors.save && (
              <p className="text-red-500 text-sm mr-auto self-center">
                {errors.save}
              </p>
            )}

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
              disabled={!hasChanges() || saving}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {saving && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUsersContent;
