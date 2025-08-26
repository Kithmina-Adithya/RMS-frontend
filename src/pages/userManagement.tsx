import React, { useState, useEffect } from "react";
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

  const ITEMS_PER_PAGE = 10;

  // Mock user data
  const allUsers: User[] = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    name: "Kithmina Adithya",
    email: "kithmina@orefil.com",
    role: "Admin",
    jobRole: "AI / ML Engineer",
    department: "AI Department",
    status: i % 4 === 0 ? "Deactivate" : "Active",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  }));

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

  const ActionMenu = ({ user }: { user: User }) => (
    <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-2 min-w-[180px]">
      <button
        className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded w-full text-left"
        onClick={() => setActiveDropdown(null)}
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
        className="flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded w-full text-left"
        onClick={() => setActiveDropdown(null)}
      >
        <UserX className="w-4 h-4" />
        Deactivate
      </button>
    </div>
  );

  const CustomizeModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
        <h2 className="text-lg font-semibold mb-4">Customize Features</h2>

        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by feature name"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {[
            { name: "Add Users", checked: true },
            { name: "Add Job Profiles", checked: true },
            { name: "Edit Users", checked: true },
            { name: "Add Departments", checked: true },
            { name: "Edit Departments", checked: true },
          ].map((feature) => (
            <div key={feature.name} className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{feature.name}</span>
              <input
                type="checkbox"
                checked={feature.checked}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                readOnly
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowCustomizeModal(false)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Save
          </button>
        </div>
      </div>
    </div>
  );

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

  const roles = ["Admin", "HR Head", "Department Head", "Department User"];
  const statuses: User["status"][] = ["Active", "Deactivate"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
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
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" /> Add User
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
          {/* Search Bar */}
          <div className="relative min-w-[280px] max-w-md">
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
          <div className="relative custom-dropdown min-w-[140px]">
            <button
              onClick={() => setOpenRoleDropdown(!openRoleDropdown)}
              className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center"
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
              className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center"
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
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 transition-colors"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Fixed Header */}
          <div className="bg-gray-50 border-b border-gray-200">
            <table className="w-full min-w-[800px]">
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
          <div className="overflow-y-auto max-h-[500px] overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <tbody className="bg-white divide-y divide-gray-200">
                {currentUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 w-[120px]">
                      {user.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 w-[180px]">
                      {user.jobRole}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 w-[150px]">
                      {user.department}
                    </td>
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
                        {activeDropdown === user.id && <ActionMenu user={user} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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
        </div>

        {/* Customize Modal */}
        {showCustomizeModal && <CustomizeModal />}
      </div>
    </div>
  );
};

export default UserManagement;
