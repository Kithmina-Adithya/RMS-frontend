import React, { useEffect, useState } from "react";
import {Search, Loader, X} from "lucide-react";
import axios from "axios";
import api from "../../services/api";

interface AddDepartmentProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (department: { name: string; headId: number | null }) => Promise<void>; // Remove headName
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

const AddDepartment: React.FC<AddDepartmentProps> = ({
  isOpen,
  onClose,
  onSave,
  editingDepartment,
  isEditing = false,
}) => {
  const [formData, setFormData] = useState({ 
    name: "", 
    headId: null as number | null 
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Add these new state variables in AddDepartment component
  const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<{ id: number; name: string } | null>(null);

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Add this function in AddDepartment component
  const fetchUsers = async (searchTerm: string = "") => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await api.get('/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        params: searchTerm ? { search: searchTerm } : {} // Add search param if API supports it
      });

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = response.data;
      
      if (result.success && result.data) {
        setUsers(result.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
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
      try {
        await onSave(formData);
        setFormData({ name: "", headId: null });
        setSelectedUser(null);
        setUserSearchTerm("");
        setErrors({});
        
        // Set success message
        setSuccessMsg(isEditing ? "Department updated successfully!" : "Department added successfully!");
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setSuccessMsg("");
        }, 3000);
        
        onClose();
      } catch (error) {
        console.error('Error saving department:', error);
        // Optionally show error message
        setSuccessMsg("Error saving department. Please try again.");
        setTimeout(() => {
          setSuccessMsg("");
        }, 3000);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Handle "Not Assigned" selection
  const handleNotAssignedSelection = () => {
    setSelectedUser(null);
    setUserSearchTerm("Not Assigned");
    setShowUserDropdown(false);
    setFormData((prev) => ({ ...prev, headId: null }));
  };

  // Handle clearing the selection
  const handleClearSelection = () => {
    setSelectedUser(null);
    setUserSearchTerm("");
    setFormData((prev) => ({ ...prev, headId: null }));
  };

  useEffect(() => {
    if (isOpen) {
      if (isEditing && editingDepartment) {
        // Pre-fill form with existing department data
        setFormData({
          name: editingDepartment.name,
          headId: editingDepartment.headId || null, // You'll need to add this to Department type
        });
        setSelectedUser(editingDepartment.headId ? { 
          id: editingDepartment.headId, 
          name: editingDepartment.headName 
        } : null);
        setUserSearchTerm(editingDepartment.headName || "Not Assigned");
      } else {
        // Reset form for new department
        setFormData({
          name: "",
          headId: null,
        });
        setSelectedUser(null);
        setUserSearchTerm("");
      }
      setErrors({});
      setShowUserDropdown(false);
    }
  }, [isOpen, isEditing, editingDepartment]);

  useEffect(() => {
    if (!isOpen) {
      // Clear success message when modal closes
      setSuccessMsg("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.user-dropdown-container')) {
        setShowUserDropdown(false);
      }
    };
    
    if (showUserDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserDropdown]);

  return (
    <>
      {/* Main Modal */}
      {isOpen && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 relative">

            {/* Title */}
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {isEditing ? "Edit Department" : "Add Department"}
            </h2>

            {/* Form */}
            <div className="space-y-4">
              {/* Department Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name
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

              {/* Department Head Name */}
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
                        
                        // Clear "Not Assigned" when user starts typing
                        if (e.target.value !== "Not Assigned") {
                          setFormData((prev) => ({ ...prev, headId: null }));
                        }
                        
                        // Debounce the API call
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
                    {/* Clear button */}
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
                  
                  {/* User Dropdown */}
                  {showUserDropdown && (
                    <div className="relative user-dropdown-container">
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg z-50 max-h-48 overflow-y-auto">
                        {/* Not Assigned Option */}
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
                            .filter(user => 
                              user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) &&
                              userSearchTerm !== "Not Assigned"
                            )
                            .map((user) => (
                              <div
                                key={user.id}
                                onClick={() => {
                                  setSelectedUser(user);
                                  setUserSearchTerm(user.name);
                                  setShowUserDropdown(false);
                                  setFormData((prev) => ({ ...prev, headId: user.id }));
                                }}
                                className="p-3 hover:bg-gray-100 cursor-pointer"
                              >
                                {user.name}
                              </div>
                            ))
                        ) : userSearchTerm !== "Not Assigned" ? (
                          <div className="p-3 text-center text-gray-500">
                            No users found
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

            {/* Action Buttons */}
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
                {isSubmitting ? "Saving..." : (isEditing ? "Update" : "Save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast stays outside modal lifecycle */}
      {successMsg && (
        <div className="fixed top-0 left-0 right-0 z-50 flex ">
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 rounded-r-lg shadow-lg flex items-center space-x-3 ">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-100 border border-gray-900 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-gray-900 font-medium" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <span className="text-gray-900 font-medium">{successMsg}</span>
          </div>
        </div>
      )}

    </>
  );
};

export default AddDepartment;
