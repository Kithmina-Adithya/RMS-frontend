import React, { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";
import {useUnsavedChangesContext} from '../../components/UnsavedChangesContext';
 
interface Role {
  role_id: number;
  role_name: string;
}
 
interface JobRole {
  job_profile_id: number;
  job_profile_title: string;
  status: string; 
}
 
interface User {
  id: number;
  name: string;
  email: string;
  role: string;            // API gives string, not ID
  jobRole: string;         // API gives string, not ID
  department?: string;
  avatar?: string;
  status?: string;
}
 
const EditUsersContent: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Unsaved changes context
  const { setHasUnsavedChanges } = useUnsavedChangesContext();

 
  
 
  const user = location.state as User | undefined;
 
  const [formData, setFormData] = useState({
    role: 0,
    jobRole: 0,
    name: "",
  });
  const [showNotification, setShowNotification] = useState(false);
 
  const [originalData, setOriginalData] = useState<User | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Check for unsaved changes
  useEffect(() => {
    // Only check once original data is loaded
    if (originalData && roles.length > 0 && jobRoles.length > 0) {
      setHasUnsavedChanges(hasChanges());
    }
  }, [formData, originalData, roles, jobRoles, setHasUnsavedChanges]);
 
  // Initialize form
  useEffect(() => {
    if (user && roles.length > 0 && jobRoles.length > 0) {
      const matchedRole = roles.find(r => r.role_name === user.role);
      const matchedJobRole = jobRoles.find(j => j.job_profile_title === user.jobRole);
 
      setOriginalData(user);
      setFormData({
        role: matchedRole ? matchedRole.role_id : 0,
        jobRole: matchedJobRole ? matchedJobRole.job_profile_id : 0,
        name: user.name,
      });
    }
  }, [user, roles, jobRoles]);
 
  // Fetch roles
  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await api.get(
        "/roles/active",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) setRoles(res.data.data);
    } catch (err) {
      console.error("Error fetching roles:", err);
    }
  };
 
  // Fetch job roles
  // Fetch job roles (only Active)
const fetchJobRoles = async () => {
  try {
    const token = localStorage.getItem("authToken");
    const res = await api.get("/job-profiles", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.data.success) {
      // ✅ Filter only ACTIVE job profiles
      const activeJobRoles = (res.data.data || []).filter(
        (job: JobRole) => job.status?.toLowerCase() === "active"
      );

      setJobRoles(activeJobRoles);
    }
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
 
    // find role & jobRole IDs from the names
    const originalRoleId = roles.find(r => r.role_name === originalData.role)?.role_id || 0;
    const originalJobRoleId = jobRoles.find(j => j.job_profile_title === originalData.jobRole)?.job_profile_id || 0;
 
    return (
      formData.role !== originalRoleId ||
      formData.jobRole !== originalJobRoleId ||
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
          role_id: formData.role,
          job_profile_id: formData.jobRole,
          performedByUserId,
        };
       
        console.log("Payload for update:", payload);
 
        const res = await api.put(
          `/users/${originalData.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
 
        if (res.data.success) {
          setHasUnsavedChanges(false); // reset unsaved changes
          setShowNotification(true); //  show success notification
          setTimeout(() => {
            setShowNotification(false);
            navigate("/users"); // navigate after notification
          }, 3000);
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
 
  const handleCancel = () => 
    {
      setHasUnsavedChanges(false);//Reset Unsaved Changes
      navigate("/users");
    };
 
  if (!user) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <p className="text-gray-600">No user data found. Please go back.</p>
      </div>
    );
  }
 
  return (
    <div className="flex-1 min-h-screen bg-white p-6 rounded-lg shadow">
       {/*  Success Notification */}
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
              User details updated successfully!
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
                    {job.job_profile_title}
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