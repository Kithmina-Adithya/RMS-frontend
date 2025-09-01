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
} from "lucide-react";
import notFound from "../../assets/images/NotFound.png";
import AddDepartment from "./addDepartment";

type Department = {
  id: number;
  name: string;
  headName: string;
  noOfJobProfiles: string;
  noOfUsers: number;
  status: "Active" | "Deactivate";
};

const DepartmentManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [confirmAction, setConfirmAction] = useState<{
    department: Department | null;
    type: "activate" | "deactivate" | null;
  }>({ department: null, type: null });

  const ITEMS_PER_PAGE = 10;

  const [departments, setDepartments] = useState<Department[]>(
    Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      name: i === 0 ? "Software Development" : "AI / ML",
      headName: "Kithmina Adithya",
      noOfJobProfiles: "5",
      noOfUsers: Math.floor(Math.random() * 200) + 10,
      status: i % 3 === 0 ? "Deactivate" : "Active",
    }))
  );

  // Apply filters
  const filteredDepartments = departments.filter((dept) => {
    const matchesSearch = dept.name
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

  // Confirmation Modal
  const ConfirmModal = () => {
    if (!confirmAction.department || !confirmAction.type) return null;

    const { type } = confirmAction;
    const isDeactivating = type === "deactivate";

    const handleConfirm = () => {
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === confirmAction.department!.id
            ? { ...d, status: isDeactivating ? "Deactivate" : "Active" }
            : d
        )
      );

      setSuccessMessage(
        isDeactivating
          ? "Department Deactivated Successfully!"
          : "Department Activated Successfully!"
      );

      setConfirmAction({ department: null, type: null });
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
          onClick={() => setActiveDropdown(null)}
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

  const handleSaveDepartment = (department: { name: string; headName: string }) => {
    console.log("New Department:", department);
    // 🔥 Call your API here to save department
    // await fetch("/api/departments", { method: "POST", body: JSON.stringify(department) })
  };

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
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveDepartment}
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
