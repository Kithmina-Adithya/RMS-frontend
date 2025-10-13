import React, { useEffect, useState } from "react";
import { Search, Loader, X } from "lucide-react";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface AddDepartmentProps {
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  editingDepartment?: Department | null;
  isEditing?: boolean;
}

type Department = {
  id: number;
  name: string;
  headName: string;
  headId?: number | null;
  noOfJobProfiles: string;
  noOfUsers: number;
  status: "Active" | "Deactive";
};

// Updated User interface to include department
interface User {
  id: number;
  name: string;
  department_name?: string;
}

const AddDepartment: React.FC<AddDepartmentProps> = ({
  isOpen,
  onClose,
  onRefresh,
  editingDepartment,
  isEditing = false,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    headId: null as number | null,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const getAuthToken = () => {
    return localStorage.getItem("authToken");
  };

  const addDepartment = async (department: { name: string; headId: number | null }) => {
    try {
      const token = getAuthToken();
      if (!token) throw new Error("No authentication token found");

      const currentUser = authService.getCurrentUser();
      const performedByUserId = currentUser?.user_id || currentUser?.id;

      const response = await api.post(
        "/departments",
        {
          department_name: department.name,
          department_head_id: department.headId,
          is_active: true,
          performedByUserId: performedByUserId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = response.data;

      if (result.success) {
        await onRefresh();
        return { success: true, message: "Department added successfully!" };
      } else {
        throw new Error(result.message || "Failed to add department");
      }
    } catch (err: any) {
      console.error("Error adding department:", err);
      let errorMessage = "Failed to add department. Please try again.";

      if (err?.response?.status === 409) {
        errorMessage = "Department name already exists. Please choose a different name.";
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      return { success: false, message: errorMessage };
    }
  };

  const updateDepartment = async (
    departmentId: number,
    department: { name: string; headId: number | null }
  ) => {
    try {
      const token = getAuthToken();
      if (!token) throw new Error("No authentication token found");

      const currentUser = authService.getCurrentUser();
      const performedByUserId = currentUser?.user_id || currentUser?.id;

      const response = await api.put(
        `/departments/${departmentId}`,
        {
          department_id: departmentId,
          department_name: department.name,
          department_head_id: department.headId,
          performedByUserId: performedByUserId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = response.data;

      if (result.success) {
        await onRefresh();
        return { success: true, message: "Department updated successfully!" };
      } else {
        throw new Error(result.message || "Failed to update department");
      }
    } catch (err: any) {
      console.error("Error updating department:", err);
      let errorMessage = "Failed to update department. Please try again.";

      if (err?.response?.status === 409) {
        errorMessage = "Department name already exists. Please choose a different name.";
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      return { success: false, message: errorMessage };
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const fetchUsers = async (searchTerm: string = "") => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem("authToken");
      if (!token) throw new Error("No authentication token found");

      const response = await api.get("/users", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        params: searchTerm ? { search: searchTerm } : {},
      });

      const result = response.data;

      if (result.success && result.data) {
        const usersWithDepartments = result.data.filter(
          (user: User) => user.department_name && user.department_name.trim() !== ""
        );
        setUsers(usersWithDepartments);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = "Department Name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (validateForm()) {
      setIsSubmitting(true);
      setErrors({});

      try {
        let result;
        if (isEditing && editingDepartment) {
          result = await updateDepartment(editingDepartment.id, formData);
        } else {
          result = await addDepartment(formData);
        }

        if (result.success) {
          setFormData({ name: "", headId: null });
          setSelectedUser(null);
          setUserSearchTerm("");
          setErrors({});
          setSuccessMsg(result.message);

          // 👇 Delay closing modal so message is visible
          setTimeout(() => {
            setSuccessMsg("");
            onClose();
          }, 1500);
        } else {
          if (result.message.toLowerCase().includes("name")) {
            setErrors({ name: result.message });
          } else {
            setErrors({ general: result.message });
          }
        }
      } catch (error) {
        console.error("Error saving department:", error);
        setErrors({ general: "An unexpected error occurred. Please try again." });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleNotAssignedSelection = () => {
    setSelectedUser(null);
    setUserSearchTerm("Not Assigned");
    setShowUserDropdown(false);
    setFormData((prev) => ({ ...prev, headId: null }));
  };

  const handleClearSelection = () => {
    setSelectedUser(null);
    setUserSearchTerm("");
    setFormData((prev) => ({ ...prev, headId: null }));
  };

  useEffect(() => {
    if (isOpen) {
      if (isEditing && editingDepartment) {
        setFormData({
          name: editingDepartment.name,
          headId: editingDepartment.headId || null,
        });
        setSelectedUser(
          editingDepartment.headId
            ? { id: editingDepartment.headId, name: editingDepartment.headName }
            : null
        );
        setUserSearchTerm(editingDepartment.headName || "Not Assigned");
      } else {
        setFormData({ name: "", headId: null });
        setSelectedUser(null);
        setUserSearchTerm("");
      }
      setErrors({});
      setShowUserDropdown(false);
    }
  }, [isOpen, isEditing, editingDepartment]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".user-dropdown-container")) {
        setShowUserDropdown(false);
      }
    };

    if (showUserDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserDropdown]);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {isEditing ? "Edit Department" : "Add Department"}
            </h2>

            <div className="space-y-4">
              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {errors.general}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter department name"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Head Name
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={userSearchTerm}
                      onChange={(e) => {
                        setUserSearchTerm(e.target.value);
                        setSelectedUser(null);
                        setShowUserDropdown(true);

                        if (e.target.value !== "Not Assigned") {
                          setFormData((prev) => ({ ...prev, headId: null }));
                        }

                        const timeoutId = setTimeout(() => {
                          fetchUsers(e.target.value);
                        }, 300);

                        return () => clearTimeout(timeoutId);
                      }}
                      onFocus={() => {
                        setShowUserDropdown(true);
                        if (users.length === 0) {
                          fetchUsers();
                        }
                      }}
                      placeholder="Search Department Head Name"
                      className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                        errors.headName ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {(userSearchTerm || selectedUser) && (
                      <button
                        type="button"
                        onClick={handleClearSelection}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {showUserDropdown && (
                    <div className="relative user-dropdown-container">
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg z-50 max-h-48 overflow-y-auto shadow-lg">
                        <div
                          onClick={handleNotAssignedSelection}
                          className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 text-gray-500 italic"
                        >
                          Not Assigned
                        </div>

                        {loadingUsers ? (
                          <div className="p-3 text-center text-gray-500">
                            <Loader className="w-4 h-4 animate-spin inline mr-2" />
                            Loading users...
                          </div>
                        ) : users.length > 0 ? (
                          users
                            .filter(
                              (user) =>
                                user.name
                                  .toLowerCase()
                                  .includes(userSearchTerm.toLowerCase()) &&
                                userSearchTerm !== "Not Assigned"
                            )
                            .map((user) => (
                              <div
                                key={user.id}
                                onClick={() => {
                                  setSelectedUser(user);
                                  setUserSearchTerm(user.name);
                                  setShowUserDropdown(false);
                                  setFormData((prev) => ({
                                    ...prev,
                                    headId: user.id,
                                  }));
                                }}
                                className="p-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                              >
                                <div className="font-medium text-gray-900">
                                  {user.name}
                                </div>
                                {user.department_name && (
                                  <div className="text-sm text-gray-500 mt-1">
                                    {user.department_name}
                                  </div>
                                )}
                              </div>
                            ))
                        ) : userSearchTerm !== "Not Assigned" ? (
                          <div className="p-3 text-center text-gray-500">
                            No users with departments found
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                  {errors.headName && (
                    <p className="text-red-500 text-sm mt-1">{errors.headName}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={onClose}
                className="px-5 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Saving..." : isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      

      {successMsg && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
          style={{ animation: "slideInOut 3s forwards" }}
          >
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-gray-900 font-medium"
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
            <span className="text-gray-900 font-medium">{successMsg}</span>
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
    </>
  );
};

export default AddDepartment;
