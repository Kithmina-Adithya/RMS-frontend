import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  MoreVertical,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Edit,
  UserX,
  ChevronDown,
  Loader
} from "lucide-react";
import notFound from "../../assets/images/NotFound.png";
import AddDepartment from "./addDepartment";
import axios  from "axios";

type Department = {
  id: number;
  name: string;
  headName: string;
  headId?: number | null;
  noOfJobProfiles: string;
  noOfUsers: number;
  status: "Active" | "Deactivate";
};

type ApiDepartment = {
  department_id: number;
  department_name: string;
  department_head_name: string;
  department_head_id?: number | null;
  job_profiles_count: number;
  users_count: number;
  is_active: boolean;
};

type ApiResponse = {
  success: boolean;
  data: ApiDepartment[];
  message?: string;
};

const DepartmentManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    department: Department | null;
    type: "activate" | "deactivate" | null;
  }>({ department: null, type: null });

  const ITEMS_PER_PAGE = 10;

  // Get token from localStorage (or wherever you store it)
  const getAuthToken = () => {
    return localStorage.getItem('authToken');
  };

  // API call to fetch departments
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = getAuthToken();
      
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      const response = await axios.get('http://localhost:4000/api/v1/departments/list/all', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status !== 200) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse = response.data;
      console.log('API Response:', result);

      if (result.success && result.data) {
        // Map API response to component's expected format
        const mappedDepartments: Department[] = result.data.map((apiDept: ApiDepartment) => ({
          id: apiDept.department_id,
          name: apiDept.department_name,
          headName: apiDept.department_head_name,
          headId: apiDept.department_head_id,
          noOfJobProfiles: apiDept.job_profiles_count.toString(),
          noOfUsers: apiDept.users_count,
          status: apiDept.is_active ? "Active" : "Deactivate"
        }));
        
        setDepartments(mappedDepartments);
      } else {
        throw new Error(result.message || 'Failed to fetch departments');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Error fetching departments:', err);
    } finally {
      setLoading(false);
    }
  };

  // API call to update department status
  const updateDepartmentStatus = async (departmentId: number, newStatus: "Active" | "Deactivate") => {
    try {
      const token = getAuthToken();
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Get the current department to preserve other data
      const currentDept = departments.find(d => d.id === departmentId);

      const response = await axios.put(
        `http://localhost:4000/api/v1/departments/${departmentId}`,
        { 
          department_id: departmentId,
          department_head_id: currentDept?.headId || null,
          is_active: newStatus === "Active"
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = response.data;
      
      if (result.success) {
        // Update local state
        setDepartments((prev) =>
          prev.map((d) =>
            d.id === departmentId ? { ...d, status: newStatus } : d
          )
        );
        
        setSuccessMessage(
          newStatus === "Deactivate"
            ? "Department Deactivated Successfully!"
            : "Department Activated Successfully!"
        );
      } else {
        throw new Error(result.message || 'Failed to update department status');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update department';
      setError(errorMessage);
      console.error('Error updating department:', err);
    }
  };

  // API call to update department details
  const updateDepartmentDetails = async (departmentId: number, department: { name: string; headId: number | null }) => {
    try {
      const token = getAuthToken();
      
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.put(
        `http://localhost:4000/api/v1/departments/${departmentId}`,
        {
          department_id: departmentId,
          department_name: department.name,
          department_head_id: department.headId
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status !== 200) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = response.data;
      
      if (result.success) {
        // Refresh the departments list to get updated data
        await fetchDepartments();
        setSuccessMessage("Department updated successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(result.message || 'Failed to update department');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update department';
      setError(errorMessage);
      console.error('Error updating department:', err);
    }
  };

  // Fetch departments on component mount
  useEffect(() => {
    fetchDepartments();
  }, []);

  // Apply filters
  const filteredDepartments = departments.filter((dept) => {
    const matchesSearch = dept.name && dept.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter ? dept.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredDepartments.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentDepartments = filteredDepartments.slice(startIndex, endIndex);

  // Reset filters
  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  // Retry function for error cases
  const handleRetry = () => {
    fetchDepartments();
  };

  // Handle save department (both add and edit)
  const handleSaveDepartment = async (department: { name: string; headId: number | null }) => {
      if (editingDepartment) {
      // Update existing department
      await updateDepartmentDetails(editingDepartment.id, department);
    } else {
      // Add new department
      try {
        const token = getAuthToken();
        
        if (!token) {
          throw new Error('No authentication token found');
        }

        // show all the data that go to the API
        console.log('Adding Department:', department);

        const response = await axios.post('http://localhost:4000/api/v1/departments', {
          department_name: department.name,
          department_head_id: department.headId,
          is_active: true
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.status !== 200 && response.status !== 201) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = response.data;
        
        if (result.success) {
          // Refresh the departments list
          await fetchDepartments();
          setSuccessMessage("Department added successfully!");
          setTimeout(() => setSuccessMessage(""), 3000);
        } else {
          throw new Error(result.message || 'Failed to add department');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to add department';
        setError(errorMessage);
        console.error('Error adding department:', err);
      }
    }
  };

  // Handle edit department
  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department);
    setActiveDropdown(null);
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDepartment(null);
  };

  // Confirmation Modal
  const ConfirmModal = () => {
    if (!confirmAction.department || !confirmAction.type) return null;

    const { type } = confirmAction;
    const isDeactivating = type === "deactivate";

    const handleConfirm = async () => {
      const newStatus = isDeactivating ? "Deactivate" : "Active";
      await updateDepartmentStatus(confirmAction.department!.id, newStatus);
      
      setConfirmAction({ department: null, type: null });
      setSuccessMessage(
        isDeactivating
          ? "Department Deactivated Successfully!"
          : "Department Activated Successfully!"
      );
      setTimeout(() => setSuccessMessage(""), 3000);
    };

    return (
      <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
        <div className="bg-white p-6 rounded-xl shadow-lg w-96">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
              <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900">
              Are you sure?
            </h3>
            <p className="text-gray-600 text-center text-sm mb-6">
              {isDeactivating
                ? "Are you sure you want to deactivate this department? They will lose access immediately."
                : "Are you sure you want to activate this department? They will regain access immediately."}
            </p>
            <div className="flex gap-3 w-full">
              <button
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                onClick={() =>
                  setConfirmAction({ department: null, type: null })
                }
              >
                No
              </button>
              <button
                className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                  isDeactivating
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
                onClick={handleConfirm}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ActionMenu
  const ActionMenu = ({ department }: { department: Department }) => {
    const isActive = department.status === "Active";
    return (
      <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-2 min-w-[200px]">
        <button
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded w-full text-left"
          onClick={() => handleEditDepartment(department)}
        >
          <Edit className="w-4 h-4" />
          Edit Department
        </button>
        <button
          className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full text-left ${
            isActive
              ? "text-red-600 hover:bg-red-50"
              : "text-green-600 hover:bg-green-50"
          }`}
          onClick={() => {
            setConfirmAction({
              department,
              type: isActive ? "deactivate" : "activate",
            });
            setActiveDropdown(null);
          }}
        >
          <UserX className="w-4 h-4" />
          {isActive ? "Deactivate" : "Activate"}
        </button>
      </div>
    );
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".dropdown-container")) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const statuses: Department["status"][] = ["Active", "Deactivate"];

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center">
              <Loader className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-red-600 text-2xl">⚠</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Departments</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={handleRetry}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 flex items-center gap-3 min-w-[300px]">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <svg
                className="w-4 h-4 text-green-600"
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
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Departments
            </h1>
            <p className="text-gray-600">
              Manage all departments with ease. Add, update, or deactivate
              departments to keep your organization structured and efficient.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Department
          </button>

          {/* Add Department Modal */}
         <AddDepartment
            isOpen={isModalOpen || !!editingDepartment}
            onClose={handleCloseModal}
            onSave={handleSaveDepartment}
            editingDepartment={editingDepartment}
            isEditing={!!editingDepartment}
          />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
          {/* Search Bar */}
          <div className="relative min-w-[360px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by Department Name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="relative custom-dropdown min-w-[200px]">
            <button
              onClick={() => setStatusFilter(statusFilter ? "" : "Active")}
              className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center text-gray-500"
            >
              {statusFilter || "Department Status"}
              <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {statusFilter && (
              <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                {statuses.map((status) => (
                  <div
                    key={status}
                    onClick={() => {
                      setStatusFilter(status);
                    }}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                  >
                    {status}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset Button */}
          <button
            onClick={resetFilters}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-60"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    Department Name
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    Department Head Name
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    No of Job Profiles
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    No of Users
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    Department Status
                  </th>
                  <th className="px-6 py-4 text-left font-medium text-gray-500 ">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentDepartments.length > 0 ? (
                  currentDepartments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-left">{dept.name}</td>
                      <td className="px-6 py-4">{dept.headName}</td>
                      <td className="px-6 py-4 text-center">{dept.noOfJobProfiles}</td>
                      <td className="px-6 py-4 text-center">{dept.noOfUsers}</td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            dept.status === "Active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {dept.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative dropdown-container">
                          <button
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            onClick={() =>
                              setActiveDropdown(
                                activeDropdown === dept.id ? null : dept.id
                              )
                            }
                          >
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                          </button>
                          {activeDropdown === dept.id && (
                            <ActionMenu department={dept} />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      <div className="flex flex-col items-center justify-center">
                        <img
                          src={notFound}
                          alt="No Results"
                          className="w-32 h-32 mb-4"
                        />
                        <h1 className="text-black font-bold text-xl">
                          No Results Found
                        </h1>
                        <p className="text-black">
                          We couldn't find what you searched for. Try again.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </button>
          <div className="hidden md:flex items-center">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-2 text-sm font-medium rounded-lg ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      {/* Confirm Modal */}
      <ConfirmModal />
    </div>
  );
};

export default DepartmentManagement;
