import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  ChevronDown,
  Calendar,
  Plus,
} from "lucide-react";

import { authService } from "../../services/auth";
import api from "../../services/api";
import notFound from "../../assets/images/NotFound.png";

// Correct Vacancy type for API response
type Vacancy = {
  id: number;
  jobProfileId: number;
  title: string;
  department: string;
  department_id: number;
  vacancies: number;
  status: "Active" | "Inactive" | "Upcoming";
  start_date: string;
  end_date: string;
};

// Define a type for departments
type Department = {
  id: number;
  name: string;
};

const VacancyManagement = () => {
  const [activeTab, setActiveTab] = useState("Active Vacancies");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const itemsPerPage = 12; // Changed from 6 to 12

  // Get user's department info for filtering
  const userDepartmentId = currentUser?.department_id;
  const userRoleId = currentUser?.role_id;

  // Check if user is Department Head (role_id: 3) or Department User (role_id: 4)
  const isDepartmentSpecificUser = userRoleId === 3 || userRoleId === 4;

  // Define feature permissions
  const hasAddVacancies = allowedFeatureIds.includes("VM004");
  const hasViewActiveVacancies = allowedFeatureIds.includes("VM001");
  const hasViewInactiveVacancies = allowedFeatureIds.includes("VM002");
  const hasViewUpcomingVacancies = allowedFeatureIds.includes("VM003");

  const [vacancies, setVacancies] = useState({
    pending: [] as Vacancy[],
    active: [] as Vacancy[],
    inactive: [] as Vacancy[],
  });

  // Updated handleCardClick to navigate to page instead of opening modal
  const handleCardClick = (job: Vacancy) => {
    navigate(`/vacancy/${job.id}`);
  };

  // Add these state variables to your existing component
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // Check for navigation state messages (from successful actions)
  useEffect(() => {
    if (location.state?.message) {
      setNotificationMessage(location.state.message);
      setShowNotification(true);

      // Auto hide notification after 3 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);

      // Clear the state to prevent showing the message again
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Helper function to format dates
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  // Fetch departments from API
  const fetchDepartments = async () => {
    try {
      console.log("Fetching departments...");

      let response;

      // For Department Head (role_id: 3) or Department User (role_id: 4), fetch their specific department
      if (isDepartmentSpecificUser && userDepartmentId) {
        console.log(
          `Fetching department ${userDepartmentId} for department-specific user (Role ID: ${userRoleId})`
        );

        try {
          response = await api.get(`/departments/${userDepartmentId}`);
        } catch (error) {
          console.log(
            "Single department endpoint failed, fetching all and filtering",
            error
          );
          response = await api.get("/departments");
        }
      } else {
        response = await api.get("/departments");
      }

      console.log("Departments API Response:", response);

      let departmentData = [];

      if (response.data) {
        if (Array.isArray(response.data)) {
          departmentData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          departmentData = response.data.data;
        } else if (response.data.department_id) {
          departmentData = [response.data];
        }
      }

      console.log("Department Data:", departmentData);

      let validDepartments = departmentData
        .filter(
          (dept: any) => dept && dept.department_id && dept.department_name
        )
        .map((dept: any) => ({
          id: dept.department_id,
          name: dept.department_name,
        }));

      if (isDepartmentSpecificUser && userDepartmentId) {
        validDepartments = validDepartments.filter(
          (dept: { id: any }) => dept.id === userDepartmentId
        );
        console.log(
          `Filtered departments for user department ${userDepartmentId}:`,
          validDepartments
        );
      }

      console.log("Valid Departments:", validDepartments);
      setDepartments(validDepartments);

      if (
        isDepartmentSpecificUser &&
        userDepartmentId &&
        validDepartments.length > 0
      ) {
        const userDeptString = userDepartmentId.toString();
        setDepartmentFilter(userDeptString);
        console.log(`Auto-selected department filter: ${userDeptString}`);
      }
    } catch (error) {
      console.error("Failed to fetch departments:", error);

      console.log("Using fallback - extracting departments from job profiles");

      setTimeout(() => {
        const allJobs = [
          ...vacancies.pending,
          ...vacancies.active,
          ...vacancies.inactive,
        ];
        let uniqueDepartments = allJobs
          .filter(
            (vac: Vacancy, index: number, self: Vacancy[]) =>
              vac.department_id &&
              self.findIndex(
                (j: Vacancy) => j.department_id === vac.department_id
              ) === index
          )
          .map((job: Vacancy) => ({
            id: job.department_id,
            name: job.department,
          }));

        if (isDepartmentSpecificUser && userDepartmentId) {
          uniqueDepartments = uniqueDepartments.filter(
            (dept) => dept.id === userDepartmentId
          );

          if (uniqueDepartments.length > 0) {
            setDepartmentFilter(userDepartmentId.toString());
          }
        }

        console.log("Fallback Departments:", uniqueDepartments);
        setDepartments(uniqueDepartments);
      }, 1000);
    }
  };

  const fetchVacancies = async () => {
    try {
      let response;

      // Check if user is Department Head (role_id: 3) or Department User (role_id: 4)
      if (isDepartmentSpecificUser && userDepartmentId) {
        // Fetch vacancies for specific department
        response = await api.get(`/vacancy/department/${userDepartmentId}`);
      } else {
        response = await api.get("/vacancy/cards");
      }

      // Handle different response structures
      const rawData = response.data?.data || response.data || [];

      // Ensure data is always an array (handle single object response)
      const data = Array.isArray(rawData) ? rawData : [rawData];

      const pending: Vacancy[] = [];
      const active: Vacancy[] = [];
      const inactive: Vacancy[] = [];

      data.forEach((vac: any) => {
        console.log("Processing vacancy:", vac);

        const jobData: Vacancy = {
          id: vac.vacancy_id,
          jobProfileId: vac.job_profile_id,
          title: vac.job_profile_title,
          department: vac.department_name,
          department_id: vac.department_id || userDepartmentId || 0, // Use userDepartmentId if department_id is not in response
          vacancies: vac.count,
          status: vac.status,
          start_date: vac.start_date,
          end_date: vac.end_date,
        };

        console.log(
          `Vacancy: ${jobData.title}, Status: ${jobData.status}, Department: ${jobData.department}`
        );

        if (vac.status === "Active") {
          active.push(jobData);
        } else if (vac.status === "Inactive" || vac.status === "Closed") {
          inactive.push(jobData);
        } else if (vac.status === "Upcoming") {
          pending.push(jobData);
        } else {
          console.warn(`Unknown vacancy status: ${vac.status}`);
        }
      });

      setVacancies({ pending, active, inactive });
    } catch (error) {
      console.error("Failed to fetch vacancies:", error);
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: {
            data: unknown;
            status: number;
          };
        };
        if (axiosError.response) {
          console.error("Error response:", axiosError.response.data);
          console.error("Error status:", axiosError.response.status);
        }
      }
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchVacancies();
  }, []);

  const resetFilters = () => {
    setSearchTerm("");

    if (isDepartmentSpecificUser && userDepartmentId) {
      setDepartmentFilter(userDepartmentId.toString());
      console.log("Reset filters - kept department filter for department user");
    } else {
      setDepartmentFilter("");
    }

    setCurrentPage(1);
  };

  const filterVacancies = (jobs: Vacancy[]) =>
    jobs.filter((job) => {
      const matchesSearch = job.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      let matchesDepartment = true;
      if (isDepartmentSpecificUser && userDepartmentId)
        matchesDepartment = job.department_id === userDepartmentId;
      else if (departmentFilter)
        matchesDepartment = job.department_id.toString() === departmentFilter;
      return matchesSearch && matchesDepartment;
    });

  const filteredCounts = {
    pending: filterVacancies(vacancies.pending).length,
    active: filterVacancies(vacancies.active).length,
    inactive: filterVacancies(vacancies.inactive).length,
  };

  const getPageNumbers = (current: number, total: number) => {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];

    for (let i = 1; i <= total; i++) {
      if (
        i === 1 ||
        i === total ||
        (i >= current - delta && i <= current + delta)
      ) {
        range.push(i);
      }
    }

    let lastPage = 0;
    range.forEach((page) => {
      if (lastPage && page - lastPage > 1) rangeWithDots.push("...");
      rangeWithDots.push(page);
      lastPage = page;
    });

    return rangeWithDots;
  };

  const getPaginatedJobs = (jobs: Vacancy[]) => {
    const filteredJobs = filterVacancies(jobs);
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    return { paginatedJobs: filteredJobs.slice(startIdx, endIdx), totalPages };
  };

  // Helper function to get current jobs based on active tab
  const getCurrentJobs = () => {
    switch (activeTab) {
      case "Active Vacancies":
        return vacancies.active;
      case "Inactive Vacancies":
        return vacancies.inactive;
      case "Upcoming Vacancies":
        return vacancies.pending;
      default:
        return [];
    }
  };

  const tabs = ["Active Vacancies", "Inactive Vacancies", "Upcoming Vacancies"];

  const UpcomingVacancyCard: React.FC<{ vac: Vacancy }> = ({ vac }) => (
    <div
      onClick={() => handleCardClick(vac)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-yellow-100 hover:bg-yellow-50 transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
          <Clock className="w-6 h-6 text-yellow-600" />
        </div>

        <span className="border border-yellow-400 bg-yellow-50text-gray-700 px-6 py-2 rounded-full text-sm">
          {vac.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{vac.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{vac.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(vac.start_date)} - {formatDate(vac.end_date)}
          </span>
        </div>
      </div>
    </div>
  );

  const ActiveVacancyCard: React.FC<{ vac: Vacancy }> = ({ vac }) => (
    <div
      onClick={() => handleCardClick(vac)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-green-200 hover:bg-green-50 transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <svg
              className="w-3 h-3 text-white"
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
        <span className="border border-green-400 bg-green-50 text-gray-700 px-6 py-2 rounded-full text-sm">
          {vac.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{vac.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{vac.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(vac.start_date)} - {formatDate(vac.end_date)}
          </span>
        </div>
      </div>
    </div>
  );

  const InactiveVacancyCard: React.FC<{ vac: Vacancy }> = ({ vac }) => (
    <div
      onClick={() => handleCardClick(vac)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-red-200 hover:bg-red-50 transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-red-200 rounded-full flex items-center justify-center">
          <div className="w-6 h-6 bg-red-200 border border-white rounded-full flex items-center justify-center">
            <svg
              className="w-3 h-3 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
        <span className="border border-red-400 bg-red-50 text-gray-700 px-6 py-2 rounded-full text-sm">
          {vac.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{vac.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{vac.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(vac.start_date)} - {formatDate(vac.end_date)}
          </span>
        </div>
      </div>
    </div>
  );

  // Get current tab data and pagination
  const currentJobs = getCurrentJobs();
  const { paginatedJobs, totalPages } = getPaginatedJobs(currentJobs);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Vacancies
              {isDepartmentSpecificUser && departments.length > 0 && (
                <span className="text-lg font-normal text-gray-600 ml-2">
                  - {departments[0]?.name}
                </span>
              )}
            </h1>
            <p className="text-gray-600">
              Manage vacancies efficiently. View active, inactive, and upcoming
              vacancies, and create or update vacancies as needed.
            </p>
          </div>

          {hasAddVacancies && (
            <button
              onClick={() => navigate("/vacancy/add")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" /> Add Vacancy
            </button>
          )}
        </div>
        <div className="bg-white shadow-sm px-4 py-4 rounded-xl">
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            {tabs.map((tab) => {
              const isDisabled =
                (tab === "Active Vacancies" && !hasViewActiveVacancies) ||
                (tab === "Inactive Vacancies" && !hasViewInactiveVacancies) ||
                (tab === "Upcoming Vacancies" && !hasViewUpcomingVacancies);

              // Get count for this tab
              const count =
                tab === "Active Vacancies"
                  ? filteredCounts.active
                  : tab === "Inactive Vacancies"
                  ? filteredCounts.inactive
                  : filteredCounts.pending;

              return (
                <button
                  key={tab}
                  onClick={() => {
                    if (!isDisabled) {
                      setActiveTab(tab);
                      setCurrentPage(1); // Reset to page 1 when changing tabs
                    }
                  }}
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  } ${
                    isDisabled
                      ? "opacity-50 cursor-not-allowed hover:text-gray-600"
                      : ""
                  }`}
                  disabled={isDisabled}
                >
                  {tab} <span>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by Vacancy Name"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to page 1 when searching
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Department Filter - Custom Dropdown */}
            <div className="relative custom-dropdown min-w-[210px]">
              <button
                onClick={() =>
                  setOpenDepartmentDropdown(!openDepartmentDropdown)
                }
                disabled={isDepartmentSpecificUser}
                className={`w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none ${
                  isDepartmentSpecificUser
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-500"
                }`}
              >
                {departmentFilter
                  ? departments.find(
                      (dept) => dept.id === Number(departmentFilter)
                    )?.name
                  : "All Departments"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </button>
              {openDepartmentDropdown && !isDepartmentSpecificUser && (
                <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      onClick={() => {
                        setDepartmentFilter(dept.id.toString());
                        setOpenDepartmentDropdown(false);
                        setCurrentPage(1); // Reset to page 1 when filtering
                      }}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                    >
                      {dept.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                       rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>

          {/* Content based on active tab */}
          <div className="mb-8 bg-white shadow-sm px-4 py-4 rounded-xl ring-2 ring-gray-100">
            {/* Header based on active tab */}
            {activeTab === "Upcoming Vacancies" && (
              <div className="bg-yellow-100 shadow-sm rounded-lg p-4 mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  Upcoming Vacancies
                </h2>
                <p className="text-gray-600 text-sm">
                  Review upcoming vacancies
                </p>
              </div>
            )}

            {activeTab === "Active Vacancies" && (
              <div className="bg-green-200 shadow-sm rounded-lg p-4 mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  Active Vacancies
                </h2>
                <p className="text-gray-600 text-sm">Review active vacancies</p>
              </div>
            )}

            {activeTab === "Inactive Vacancies" && (
              <div className="bg-red-200 shadow-sm rounded-lg p-4 mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  Inactive Vacancies
                </h2>
                <p className="text-gray-600 text-sm">
                  Review inactive vacancies
                </p>
              </div>
            )}

            {/* Job cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedJobs.map((vac) => {
                if (activeTab === "Upcoming Vacancies") {
                  return <UpcomingVacancyCard key={vac.id} vac={vac} />;
                } else if (activeTab === "Active Vacancies") {
                  return <ActiveVacancyCard key={vac.id} vac={vac} />;
                } else if (activeTab === "Inactive Vacancies") {
                  return <InactiveVacancyCard key={vac.id} vac={vac} />;
                }
                return null;
              })}
            </div>

            {/* No results message */}
            {paginatedJobs.length === 0 && (
              
              <div className="flex flex-col items-center justify-center">
                  <img
                    src={notFound}
                    alt="No Results"
                    className="w-32 h-32 object-cover mb-4"
                  />
                  <h1 className="text-black font-bold text-xl">
                    No {activeTab.toLowerCase()} found.
                  </h1>
                  <p className="text-black">
                    We couldn't find what you searched for. Try searching again.
                  </p>
                </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200">
              {/* Previous Button */}
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex gap-1">
                {getPageNumbers(currentPage, totalPages).map((page, idx) =>
                  page === "..." ? (
                    <span key={idx} className="px-3 py-2 text-sm text-gray-400">
                      ...
                    </span>
                  ) : (
                    <button
                      key={idx}
                      onClick={() => setCurrentPage(page as number)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        currentPage === page
                          ? "bg-blue-600 text-white"
                          : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>

              {/* Next Button */}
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
          )}
        </div>

        {/* Success Notification */}
        {showNotification && (
          <>
            <div
              className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
              style={{
                animation: "slideInOut 3s forwards",
              }}
            >
              <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded">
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
                    {notificationMessage}
                  </p>
                </div>
              </div>
            </div>

            {/* Animation CSS */}
            <style>{`
              @keyframes slideInOut {
                0% {
                  transform: translateY(-100%);
                  opacity: 0;
                }
                10% {
                  transform: translateY(0);
                  opacity: 1;
                }
                90% {
                  transform: translateY(0);
                  opacity: 1;
                }
                100% {
                  transform: translateY(-100%);
                  opacity: 0;
                }
              }
            `}</style>
          </>
        )}
      </div>
    </div>
  );
};

export default VacancyManagement;
