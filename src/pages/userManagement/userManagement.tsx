import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  Search,
  Plus,
  MoreVertical,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Edit,
  Settings,
  UserX,
  ChevronDown,
  LockKeyhole,
} from "lucide-react";
import notFound from "../../assets/images/NotFound.png";
import avatar from "../../assets/images/avatar.png";
import CustomizeFeatures from "./customizeFeatures";
import ActivateDeactivateUser from "./activateDeactivateUser";
import { authService } from "../../services/auth";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  jobRole: string;
  department: string;
  status: "Active" | "Deactive";
  avatar: string;
};
type Role = {
  id: string;
  role_name: string;
};

const UserManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [openRoleDropdown, setOpenRoleDropdown] = useState(false);
  const [openStatusDropdown, setOpenStatusDropdown] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [showActivateDeactivateModal, setShowActivateDeactivateModal] =
    useState(false);
  const navigate = useNavigate();

  const ITEMS_PER_PAGE = 10;

  const [roles, setRoles] = useState<Role[]>([]);

  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Get logged-in user and feature permissions
  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Define feature permissions
  const hasViewUsers = allowedFeatureIds.includes("UM001"); // Can view users table
  const hasAddUsers = allowedFeatureIds.includes("UM002"); // Can add new users
  const hasEditUsers = allowedFeatureIds.includes("UM003"); // Can edit users
  const hasActiveDeactiveUsers = allowedFeatureIds.includes("UM004"); // Can delete/deactivate users
  const hasCustomizeFeatures = allowedFeatureIds.includes("UM005"); // Can customize user features
  const hasResetPasswordFeatures = allowedFeatureIds.includes("UM006"); // Can reset user passwords

  // Fetch roles
  useEffect(() => {
    if (!hasViewUsers) return;

    const fetchRoles = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const res = await axios.get("http://localhost:4000/api/v1/roles", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success && Array.isArray(res.data.data)) {
          setRoles(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching roles:", err);
      }
    };

    fetchRoles();
  }, [hasViewUsers]);

  // Fetch users
  useEffect(() => {
    if (!hasViewUsers) return;

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const res = await axios.get("http://localhost:4000/api/v1/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("Fetched users:", res.data);
        if (res.data.success && Array.isArray(res.data.data)) {
          const mappedUsers: User[] = res.data.data
            .filter((u: any) => {
              // Filter out the logged-in user
              return u.id !== currentUser?.id && u.email !== currentUser?.email;
            })
            .map((u: any) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role_name || "N/A",
              jobRole: u.job_profile_name || "N/A",
              department: u.department_name || "N/A",
              status: u.is_active ? "Active" : "Deactive",
              avatar: u.profile_picture_url || avatar,
            }));

          setAllUsers(mappedUsers);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };

    fetchUsers();
  }, [hasViewUsers]);

  // Apply filters
  const filteredUsers = allUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? user.role === roleFilter : true;
    const matchesStatus = statusFilter ? user.status === statusFilter : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset filters
  const resetFilters = () => {
    setSearchTerm("");
    setRoleFilter("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  // Handle user status update from ActivateDeactivateUser component
  const handleUserStatusUpdate = (
    userId: number,
    newStatus: "Active" | "Deactive"
  ) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    setSuccessMessage(
      newStatus === "Active"
        ? "User activated successfully!"
        : "User deactivated successfully!"
    );
    setShowActivateDeactivateModal(false);
    setSelectedUserId(null);

    // Remove message after 3 seconds
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  // Handle customize features save
  const handleCustomizeFeaturesSave = () => {
    setSuccessMessage("Custom permission updated successfully !");
    setShowCustomizeModal(false);

    // Remove message after 3 seconds
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  // ActionMenu
  const ActionMenu = ({ user }: { user: User }) => {
    const isActive = user.status === "Active";
    const isDeactivated = user.status === "Deactive";

    return (
      <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-2 min-w-[180px] flex flex-col gap-1">
        {hasEditUsers && (
          <button
            className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-100 ${
              isDeactivated
                ? "text-gray-400 cursor-not-allowed bg-gray-50"
                : "text-gray-700 hover:bg-gray-50"
            }`}
            onClick={() => {
              if (!isDeactivated) {
                navigate(`/users/editusers/${user.id}`, { state: user });
                setActiveDropdown(null);
              }
            }}
            disabled={isDeactivated}
            title={isDeactivated ? "Cannot edit deactivated user" : ""}
          >
            <Edit className="w-4 h-4" />
            Edit User
          </button>
        )}
        {hasResetPasswordFeatures && (
          <button
            className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-100 ${
              isDeactivated
                ? "text-gray-400 cursor-not-allowed bg-gray-50"
                : "text-gray-700 hover:bg-gray-50"
            }`}
            onClick={() => {
              if (!isDeactivated) {
                navigate(`/users/resetpassword/${user.id}`, { state: user });
                setActiveDropdown(null);
              }
            }}
            disabled={isDeactivated}
            title={
              isDeactivated ? "Cannot reset password for deactivated user" : ""
            }
          >
            <LockKeyhole className="w-4 h-4" />
            Reset Password
          </button>
        )}
        {hasCustomizeFeatures && (
          <button
            onClick={() => {
              if (!isDeactivated) {
                setSelectedUser(user);
                setShowCustomizeModal(true);
                setActiveDropdown(null);
              }
            }}
            className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-100 ${
              isDeactivated
                ? "text-gray-400 cursor-not-allowed bg-gray-50"
                : "text-gray-700 hover:bg-gray-50"
            }`}
            disabled={isDeactivated}
            title={
              isDeactivated
                ? "Cannot customize features for deactivated user"
                : ""
            }
          >
            <Settings className="w-4 h-4" />
            Customize Features
          </button>
        )}
        {hasActiveDeactiveUsers && (
          <button
            className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full   ${
              isActive
                ? "text-red-500 hover:bg-red-50 border border-red-200 rounded-lg px-3 py-1"
                : "text-blue-500  bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg px-3 py-1"
            }`}
            onClick={() => {
              setSelectedUserId(user.id);
              setShowActivateDeactivateModal(true);
              setActiveDropdown(null);
            }}
          >
            <UserX className="w-4 h-4" />
            {isActive ? "Deactive" : "Active"}
          </button>
        )}
        {/* Show message if user has no permissions for any actions */}
        {!hasEditUsers &&
          !hasResetPasswordFeatures &&
          !hasCustomizeFeatures &&
          !hasActiveDeactiveUsers && (
            <div className="px-0 py-0 text-sm text-gray-500 text-center ">
              Access Denied
            </div>
          )}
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
      if (!target.closest(".custom-dropdown")) {
        setOpenRoleDropdown(false);
        setOpenStatusDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const statuses: User["status"][] = ["Active", "Deactive"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Success Message - Updated styling to match UI design */}

      {successMessage && (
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
            <span className="text-gray-900 font-medium">{successMessage}</span>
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

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Users</h1>
            <p className="text-gray-600">
              Manage all platform users with ease. Add, update, and control user
              access to maintain a secure and organized system.
            </p>
          </div>
          {hasAddUsers && (
            <button
              onClick={() => navigate("/users/addusers")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
          {/* Search Bar */}
          <div className="relative min-w-[310px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by User Name or User Email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Role Filter */}
          <div className="relative custom-dropdown min-w-[200px]">
            <button
              onClick={() => setOpenRoleDropdown(!openRoleDropdown)}
              className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center text-gray-500"
            >
              {roleFilter || "User Role"}
              <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {openRoleDropdown && (
              <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                {roles.length > 0 ? (
                  roles.map((role) => (
                    <div
                      key={role.id}
                      onClick={() => {
                        setRoleFilter(role.role_name);
                        setOpenRoleDropdown(false);
                      }}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                    >
                      {role.role_name}
                    </div>
                  ))
                ) : (
                  <div className="px-3 py-2 text-gray-400">No roles found</div>
                )}
              </div>
            )}
          </div>

          {/* Status Filter */}
          <div className="relative custom-dropdown min-w-[140px]">
            <button
              onClick={() => setOpenStatusDropdown(!openStatusDropdown)}
              className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center text-gray-500"
            >
              {statusFilter || "User Status"}
              <ChevronDown className="w-4 h-4 ml-2" />
            </button>
            {openStatusDropdown && (
              <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                {statuses.map((status) => (
                  <div
                    key={status}
                    onClick={() => {
                      setStatusFilter(status);
                      setOpenStatusDropdown(false);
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
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                       rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Single scrollable container for both header and body */}
          <div className="overflow-x-auto">
            <div className="min-w-[1100px]">
              {/* Ensure minimum width for all columns */}

              <div className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 tracking-wider w-[300px]">
                        User Information
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 tracking-wider w-[120px]">
                        User Role
                      </th>
                      <th className="px-6 py-4  text-sm font-medium text-gray-500 tracking-wider w-[180px]">
                        Job Role
                      </th>
                      <th className="px-6 py-4  text-sm font-medium text-gray-500 tracking-wider w-[150px]">
                        Department
                      </th>
                      <th className="px-6 py-4 text-sm font-medium text-gray-500 tracking-wider w-[120px]">
                        User Status
                      </th>
                      <th className="px-6 py-4  text-sm font-medium text-gray-500 tracking-wider w-[80px]">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentUsers.length > 0 ? (
                      currentUsers.map((user) => (
                        <tr
                          key={user.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          {/* User Info */}
                          <td className="px-6 py-4 whitespace-nowrap w-[300px]">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <img
                                  className="h-10 w-10 rounded-full object-cover"
                                  src={user.avatar}
                                  alt={user.name}
                                />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* User Role */}
                          <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-900 w-[120px]">
                            {user.role}
                          </td>

                          {/* Job Role */}
                          <td className="px-6 py-4 text-center whitespace-nowrap text-sm w-[180px]">
                            <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                              {user.jobRole}
                            </span>
                          </td>

                          {/* Department */}
                          <td className="px-6 py-4 text-center whitespace-nowrap text-sm w-[150px]">
                            <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                              {user.department}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-6 py-4 text-center whitespace-nowrap w-[120px]">
                            <span
                              className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                user.status === "Active"
                                  ? "bg-green-50 text-green-500"
                                  : "bg-red-50 text-red-500"
                              }`}
                            >
                              {user.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-center whitespace-nowrap text-sm font-medium w-[80px]">
                            <div className="relative dropdown-container">
                              <button
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                onClick={() =>
                                  setActiveDropdown(
                                    activeDropdown === user.id ? null : user.id
                                  )
                                }
                              >
                                <MoreVertical className="w-4 h-4 text-gray-400" />
                              </button>
                              {activeDropdown === user.id && (
                                <ActionMenu user={user} />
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
                              className="w-32 h-32 object-cover mb-4"
                            />
                            <h1 className="text-black font-bold text-xl">
                              No Results Found
                            </h1>
                            <p className="text-black">
                              We couldn't find what you searched for. Try
                              searching again.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pagination */}
          {hasViewUsers && (
            <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="flex-1 flex justify-between items-center">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </button>

                <div className="hidden md:flex items-center">
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? "bg-blue-600 text-white"
                              : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <span className="px-3 py-2 text-sm text-gray-500">
                      ... {totalPages}
                    </span>
                  )}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customize Modal */}
      {showCustomizeModal && selectedUser ? (
        <CustomizeFeatures
          userId={selectedUser.id} // ✅ safe, TS knows it's not null
          onClose={() => setShowCustomizeModal(false)}
          onSave={handleCustomizeFeaturesSave}
        />
      ) : null}

      {/* Activate/Deactivate Modal */}
      {showActivateDeactivateModal && selectedUserId && (
        <ActivateDeactivateUser
          userId={selectedUserId}
          users={allUsers}
          onClose={() => {
            setShowActivateDeactivateModal(false);
            setSelectedUserId(null);
          }}
          onUserStatusUpdate={handleUserStatusUpdate}
        />
      )}
    </div>
  );
};

export default UserManagement;
