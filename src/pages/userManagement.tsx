import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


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
} from "lucide-react";
import notFound from "../assets/images/userManagement/NotFound.png";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  jobRole: string;
  department: string;
  status: "Active" | "Deactivate";
  avatar: string;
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
  const [successMessage, setSuccessMessage] = useState(""); // Fixed: moved to main component
  const navigate = useNavigate();

  const [confirmAction, setConfirmAction] = useState<{
    user: User | null;
    type: "activate" | "deactivate" | null;
  }>({ user: null, type: null });
  const ITEMS_PER_PAGE = 10;

  const [allUsers, setAllUsers] = useState<User[]>(
    Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      name: "Kithmina Adithya",
      email: "kithmina@orefil.com",
      role: "Admin",
      jobRole: "AI / ML Engineer",
      department: "AI Department",
      status: i % 4 === 0 ? "Deactivate" : "Active",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    }))
  );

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

  // Confirmation Modal Component
  const ConfirmModal = () => {
    if (!confirmAction.user || !confirmAction.type) return null;

    const { type } = confirmAction;
    const isDeactivating = type === "deactivate";

    const handleConfirm = () => {
      if (!confirmAction.user || !confirmAction.type) return;

      const isDeactivating = confirmAction.type === "deactivate";

      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === confirmAction.user!.id
            ? { ...u, status: isDeactivating ? "Deactivate" : "Active" }
            : u
        )
      );

      // Set success message
      setSuccessMessage(
        isDeactivating
          ? "User deactivated successfully!"
          : "User activated successfully!"
      );

      // Close modal
      setConfirmAction({ user: null, type: null });

      // Remove message after 3 seconds
      setTimeout(() => setSuccessMessage(""), 3000);
    };

    return (
      <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
        <div className="bg-white p-6 rounded-xl shadow-lg w-96">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
              <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900">Are you sure?</h3>
            <p className="text-gray-600 text-center text-sm mb-6">
              {isDeactivating
                ? "Are you sure you want to deactivate this user? They will lose access immediately."
                : "Are you sure you want to activate this user? They will regain access immediately."}
            </p>
            <div className="flex gap-3 w-full">
              <button
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                onClick={() => setConfirmAction({ user: null, type: null })}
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
  const ActionMenu = ({ user }: { user: User }) => {
    const isActive = user.status === "Active";

    return (
      <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-2 min-w-[180px]">
        <button
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded w-full text-left"
          onClick={() => navigate("/users/editusers")}
        >
          <Edit className="w-4 h-4" />
          Edit User
        </button>
        <button
          onClick={() => {
            setShowCustomizeModal(true);
            setActiveDropdown(null);
          }}
          className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded w-full text-left"
        >
          <Settings className="w-4 h-4" />
          Customize Features
        </button>
        <button
          className={`flex items-center gap-3 px-3 py-2 text-sm rounded w-full text-left ${
            isActive
              ? "text-red-600 hover:bg-red-50"
              : "text-green-600 hover:bg-green-50"
          }`}
          onClick={() => {
            setConfirmAction({
              user,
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

  const [features, setFeatures] = useState([
    { name: "Add Users", checked: true },
    { name: "Add Job Profiles", checked: true },
    { name: "Edit Users", checked: false },
    { name: "Add Departments", checked: true },
    { name: "Edit Departments", checked: true },
  ]);

  const [showConfirmSave, setShowConfirmSave] = useState(false);

  const CustomizeModal = () => (
    <>
      {/* Modal Overlay */}
      <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
        <div className="bg-white rounded-lg p-6 w-[500px] max-w-md mx-4">
          {/* Search Input */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by feature name"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none bg-gray-50"
              />
            </div>
          </div>

          {/* Feature Checklist */}
          <div className="space-y-4 mb-8 max-h-64 overflow-y-auto">
            {features.map((feature, index) => (
              <div
                key={feature.name}
                className="flex items-center justify-between py-2"
              >
                <span className="text-sm text-gray-700 font-medium">{feature.name}</span>
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={feature.checked}
                    onChange={() => {
                      const newFeatures = [...features];
                      newFeatures[index].checked = !newFeatures[index].checked;
                      setFeatures(newFeatures);
                    }}
                    className="sr-only"
                    id={`feature-${index}`}
                  />
                  <label
                    htmlFor={`feature-${index}`}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${
                      feature.checked
                        ? 'bg-blue-500 border-blue-500'
                        : 'bg-white border-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {feature.checked && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </label>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => setShowCustomizeModal(false)}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => setShowConfirmSave(true)}
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmSave && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
          <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <span className="text-yellow-500 text-3xl font-bold">!</span>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Are you sure ?
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to save these custom settings? Changes will overwrite the current configuration.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  onClick={() => setShowConfirmSave(false)}
                >
                  No
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                  onClick={() => {
                    // Here you can save changes to server if needed
                    setShowConfirmSave(false);
                    setShowCustomizeModal(false);
                  }}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const roles = ["Admin", "HR Head", "Department Head", "Department User"];
  const statuses: User["status"][] = ["Active", "Deactivate"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Success Message - Updated styling to match UI design */}
      {successMessage && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 flex items-center gap-3 min-w-[300px]">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Users</h1>
            <p className="text-gray-600">
              Manage all platform users with ease. Add, update, and control user
              access to maintain a secure and organized system.
            </p>
          </div>
          <button onClick={() => navigate("/users/addusers")} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add User
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
          {/* Search Bar */}
          <div className="relative min-w-[360px] max-w-md">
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
                {roles.map((role) => (
                  <div
                    key={role}
                    onClick={() => {
                      setRoleFilter(role);
                      setOpenRoleDropdown(false);
                    }}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                  >
                    {role}
                  </div>
                ))}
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
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-60"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        {/* Table Container */}
<div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
  {/* Single scrollable container for both header and body */}
  <div className="overflow-x-auto">
    <div className="min-w-[950px]"> {/* Ensure minimum width for all columns */}
      {/* Sticky Header */}
      <div className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[300px]">
                User Information
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[120px]">
                User Role
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[180px]">
                Job Role
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[150px]">
                Department
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[120px]">
                User Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[80px]">
                Actions
              </th>
            </tr>
          </thead>
        </table>
      </div>

      {/* Scrollable Body */}
      <div className="overflow-y-auto max-h-[500px]">
        <table className="w-full">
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 w-[120px]">
                    {user.role}
                  </td>

                  {/* Job Role */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm w-[180px]">
                    <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                      {user.jobRole}
                    </span>
                  </td>

                  {/* Department */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm w-[150px]">
                    <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                      {user.department}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap w-[120px]">
                    <span
                      className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        user.status === "Active"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium w-[80px]">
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
                      We couldn't find what you searched for. Try searching
                      again.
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

  {/* Pagination - remains the same */}
  <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
    <div className="flex-1 flex justify-between items-center">
      <button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
</div>

        {/* Action Confirmation Modal */}
        <ConfirmModal />

        {/* Customize Modal */}
        {showCustomizeModal && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm z-50">
            <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
              <h2 className="text-lg font-semibold mb-4">Customize Features</h2>
              {showCustomizeModal && <CustomizeModal />}
              <button
                onClick={() => setShowCustomizeModal(false)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;