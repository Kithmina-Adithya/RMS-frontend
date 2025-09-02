import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

// Types for API responses
interface Role {
  id: string;
  name: string;
}

interface JobRole {
  id: string;
  title: string;
  departmentId?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  roleId: string;
  jobRoleId: string;
}

interface EditUsersContentProps {
  userId?: string; // Pass this from your routing or parent component
}

const EditUsersContent: React.FC<EditUsersContentProps> = ({ userId }) => {
  const [formData, setFormData] = useState({
    role: '',
    jobRole: '',
    name: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [originalData, setOriginalData] = useState<User | null>(null);
  
  // States for dropdown data
  const [roles, setRoles] = useState<Role[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingJobRoles, setLoadingJobRoles] = useState(true);
  const [loadingUser, setLoadingUser] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch user data by ID
  const fetchUserData = async (id: string) => {
    try {
      setLoadingUser(true);
      const response = await fetch(`/api/users/${id}`); 
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      const userData: User = await response.json();
      
      setOriginalData(userData);
      setFormData({
        role: userData.roleId,
        jobRole: userData.jobRoleId,
        name: userData.name
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      setErrors(prev => ({ ...prev, user: 'Failed to load user data' }));
    } finally {
      setLoadingUser(false);
    }
  };

  // Fetch roles from API
  const fetchRoles = async () => {
    try {
      setLoadingRoles(true);
      const response = await fetch('http://localhost:4000/api/v1/roles/active');
      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }
      const data = await response.json();
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error);
      setErrors(prev => ({ ...prev, roles: 'Failed to load roles' }));
    } finally {
      setLoadingRoles(false);
    }
  };

  // Fetch job roles from API
  const fetchJobRoles = async () => {
    try {
      setLoadingJobRoles(true);
      const response = await fetch('/api/job-roles');
      if (!response.ok) {
        throw new Error('Failed to fetch job roles');
      }
      const data = await response.json();
      setJobRoles(data);
    } catch (error) {
      console.error('Error fetching job roles:', error);
      setErrors(prev => ({ ...prev, jobRoles: 'Failed to load job roles' }));
    } finally {
      setLoadingJobRoles(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchRoles();
    fetchJobRoles();
    
    // If userId is provided, fetch user data
    if (userId) {
      fetchUserData(userId);
    } else {
      // If no userId provided, you might want to get it from URL params
      // For demo purposes, using a sample ID
      const sampleUserId = "user123"; // Replace this with actual logic to get user ID
      fetchUserData(sampleUserId);
    }
  }, [userId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.role) newErrors.role = 'Role is required';
    if (!formData.jobRole) newErrors.jobRole = 'Job Role is required';
    if (!formData.name.trim()) newErrors.name = 'Name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasChanges = () => {
    if (!originalData) return false;
    
    return (
      formData.role !== originalData.roleId ||
      formData.jobRole !== originalData.jobRoleId ||
      formData.name !== originalData.name
    );
  };

  const handleSave = async () => {
    if (validateForm() && originalData) {
      try {
        setSaving(true);
        
        const updateData = {
          roleId: formData.role,
          jobRoleId: formData.jobRole,
          name: formData.name
        };

        const response = await fetch(`/api/users/${originalData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updateData)
        });

        if (!response.ok) {
          throw new Error('Failed to update user');
        }

        const updatedUser = await response.json();
        setOriginalData(updatedUser);
        
        console.log('User updated successfully:', updatedUser);
        alert('User updated successfully!');
        
      } catch (error) {
        console.error('Error updating user:', error);
        setErrors(prev => ({ ...prev, save: 'Failed to update user' }));
      } finally {
        setSaving(false);
      }
    }
  };

  const handleCancel = () => {
    if (originalData) {
      setFormData({
        role: originalData.roleId,
        jobRole: originalData.jobRoleId,
        name: originalData.name
      });
      setErrors({});
    }
  };

  if (loadingUser) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading user data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Users</h1>
        <p className="text-gray-600">
          Seamlessly edit user information on your platform. Update roles, personal details, and ensure smooth access management for a secure and efficient system.
        </p>
      </div>

      {errors.user && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{errors.user}</p>
        </div>
      )}

      {/* Form */}
      <div className="p-6 max-w-4xl">
        <div className="grid grid-cols-1 gap-6">
          
          {/* Email Field (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={originalData?.email || ''}
              readOnly
              disabled
              className="w-full px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              placeholder={loadingUser ? "Loading email..." : "Email will be displayed here"}
            />
            <p className="text-xs text-gray-500 mt-1">Email cannot be modified from this form</p>
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter user name"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          
          {/* Role Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <div className="relative">
              <select
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                disabled={loadingRoles}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.role ? 'border-red-500' : 'border-gray-300'
                } ${loadingRoles ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <option value="">
                  {loadingRoles ? 'Loading roles...' : 'Select Role'}
                </option>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
            {errors.roles && <p className="text-red-500 text-sm mt-1">{errors.roles}</p>}
          </div>

          {/* Job Role Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Role
            </label>
            <div className="relative">
              <select
                value={formData.jobRole}
                onChange={(e) => handleInputChange('jobRole', e.target.value)}
                disabled={loadingJobRoles}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white ${
                  errors.jobRole ? 'border-red-500' : 'border-gray-300'
                } ${loadingJobRoles ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <option value="">
                  {loadingJobRoles ? 'Loading job roles...' : 'Select Job Role'}
                </option>
                {jobRoles.map(jobRole => (
                  <option key={jobRole.id} value={jobRole.id}>
                    {jobRole.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.jobRole && <p className="text-red-500 text-sm mt-1">{errors.jobRole}</p>}
            {errors.jobRoles && <p className="text-red-500 text-sm mt-1">{errors.jobRoles}</p>}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            {errors.save && (
              <p className="text-red-500 text-sm mr-auto self-center">{errors.save}</p>
            )}
            
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUsersContent;