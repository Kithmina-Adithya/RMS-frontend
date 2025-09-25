import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import VacancyDetails from "./vacancyDetails";
import AddVacancy from "./AddVacancy";

// Define a type for job profiles with enhanced details
type JobProfile = {
  id: number;
  title: string;
  department: string;
  department_id: number;
  status: "Active" | "Deactive";
  vacancies?: number;
  users?: number;
  start_date?: string;
  end_date?: string;
};

// Define a type for departments
type Department = {
  id: number;
  name: string;
};

interface VacancyFormData {
  jobProfile: string;
  numberOfVacancies: number;
  startDate: string;
  endDate: string;
  cvSelectors: string[];
  interviewProcess: string;
}

const VacancyManagement = () => {
  const [activeTab, setActiveTab] = useState("Active Vacancies");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const navigate = useNavigate();
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);
  const [selectedVacancy, setSelectedVacancy] = useState<JobProfile | null>(
    null
  );
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const itemsPerPage = 6;

  //update when AddVacancy done (ramesh)
  const [isAddVacancyOpen, setIsAddVacancyOpen] = useState(false);
  const handleSaveVacancy = async (vacancyData: VacancyFormData) => {
    try {
      // Replace this with your actual API call
      console.log("Saving vacancy data:", vacancyData);

      // Example API call (uncomment and modify based on your API)
      // const response = await api.post('/vacancies', vacancyData);

      // Refresh the job profiles after adding vacancy
      await fetchJobProfiles();

      // Show success message
        // Show success notification
      setNotificationMessage("Vacancy added successfully");
      setShowNotification(true);
      // You can set your success message state here
      console.log("Vacancy added successfully");
    } catch (error) {
      console.error("Failed to add vacancy:", error);
      // Handle error (show error message, etc.)
    }
  };

  // Get user's department info for filtering
  const userDepartmentId = currentUser?.department_id;
  const userRole = currentUser?.role_name;

  const isDepartmentSpecificUser =
    userRole === "Department_User" || userRole === "Department_Head";

  const canViewAllDepartments = ["Admin", "HR"].includes(userRole);

  // Define feature permissions
  const hasAddVacancies = allowedFeatureIds.includes("VM004");
  const hasViewActiveVacancies = allowedFeatureIds.includes("VM001");
  const hasViewInactiveVacancies = allowedFeatureIds.includes("VM002");
  const hasViewUpcomingVacancies = allowedFeatureIds.includes("VM003");

  const [jobProfiles, setJobProfiles] = useState({
    pending: [] as JobProfile[],
    active: [] as JobProfile[],
    inactive: [] as JobProfile[],
  });

  const handleCardClick = (job: JobProfile) => {
    setSelectedVacancy(job);
    setIsDetailsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedVacancy(null);
  };

  const handleEditVacancy = (id: number) => {
    // Navigate to edit page or handle edit logic
    navigate(`/edit-vacancy/${id}`);
    setIsDetailsModalOpen(false);
  };

  // Add these state variables to your existing component
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  // Update the handleCloseVacancy function
  const handleCloseVacancy = async (id: number) => {
    try {
      // Handle vacancy closing logic here
      console.log("Closing vacancy:", id);

      // Example API call (uncomment and modify based on your API)
      // await api.put(`/vacancies/${id}/close`);

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Show success notification
      setNotificationMessage("Vacancy successfully removed.");
      setShowNotification(true);

      // Auto hide notification after 3 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);

      // Refresh job profiles to reflect the change
      await fetchJobProfiles();
    } catch (error) {
      console.error("Failed to close vacancy:", error);
      setNotificationMessage("Unable to remove vacancy. Please try again.");
      setShowNotification(true);

      setTimeout(() => {
        setShowNotification(false);
      }, 3000);
    }

    setIsDetailsModalOpen(false);
  };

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

      if (isDepartmentSpecificUser && userDepartmentId) {
        console.log(
          `Fetching department ${userDepartmentId} for department-specific user`
        );

        try {
          response = await api.get(`/departments/${userDepartmentId}`);
        } catch (singleDeptError) {
          console.log(
            "Single department endpoint failed, fetching all and filtering"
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
          ...jobProfiles.pending,
          ...jobProfiles.active,
          ...jobProfiles.inactive,
        ];
        let uniqueDepartments = allJobs
          .filter(
            (job: JobProfile, index: number, self: JobProfile[]) =>
              job.department_id &&
              self.findIndex(
                (j: JobProfile) => j.department_id === job.department_id
              ) === index
          )
          .map((job: JobProfile) => ({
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

  const fetchJobProfiles = async () => {
    try {
      let response;

      if (isDepartmentSpecificUser && userDepartmentId) {
        console.log(`Fetching job profiles for department ${userDepartmentId}`);
        try {
          response = await api.get(
            `/job-profiles/department/${userDepartmentId}`
          );
        } catch (deptSpecificError) {
          console.log(
            "Department-specific endpoint failed, fetching all and filtering"
          );
          response = await api.get("/job-profiles");
        }
      } else {
        response = await api.get("/job-profiles");
      }

      const data = response.data.data;

      const pending: JobProfile[] = [];
      const active: JobProfile[] = [];
      const inactive: JobProfile[] = [];

      interface APIJobProfile {
        job_profile_id: number;
        job_title: string;
        department_name: string;
        department_id: number;
        vacancies_count?: number;
        users_count?: number;
        is_approved: boolean;
        is_active: boolean;
        start_date?: string;
        end_date?: string;
      }

      data.forEach((job: APIJobProfile) => {
        const jobData: JobProfile = {
          id: job.job_profile_id,
          title: job.job_title,
          department: job.department_name,
          department_id: job.department_id,
          vacancies: job.vacancies_count || 0,
          users: job.users_count || 0,
          status: job.is_active ? "Active" : "Deactive",
          start_date: job.start_date,
          end_date: job.end_date,
        };

        const shouldIncludeJob =
          canViewAllDepartments ||
          !isDepartmentSpecificUser ||
          !userDepartmentId ||
          jobData.department_id === userDepartmentId;

        console.log(
          `Job: ${jobData.title}, Department: ${jobData.department_id}, User Department: ${userDepartmentId}, Should Include: ${shouldIncludeJob}`
        );

        if (shouldIncludeJob) {
          if (!job.is_approved) pending.push(jobData);
          else if (job.is_approved && job.is_active) active.push(jobData);
          else if (job.is_approved && !job.is_active) inactive.push(jobData);
        }
      });

      console.log(
        `Filtered job profiles - Pending: ${pending.length}, Active: ${active.length}, Inactive: ${inactive.length}`
      );
      setJobProfiles({ pending, active, inactive });
    } catch (error) {
      console.error("Failed to fetch job profiles:", error);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchJobProfiles();
  }, []);

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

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

  const filterJobProfiles = (jobs: JobProfile[]) =>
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

  const getPaginatedJobs = (jobs: JobProfile[]) => {
    const filteredJobs = filterJobProfiles(jobs);
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    return { paginatedJobs: filteredJobs.slice(startIdx, endIdx), totalPages };
  };

  // Helper function to get current jobs based on active tab
  const getCurrentJobs = () => {
    switch (activeTab) {
      case "Active Vacancies":
        return jobProfiles.active;
      case "Inactive Vacancies":
        return jobProfiles.inactive;
      case "Upcoming Vacancies":
        return jobProfiles.pending;
      default:
        return [];
    }
  };

  const tabs = ["Active Vacancies", "Inactive Vacancies", "Upcoming Vacancies"];

  const UpcomingVacancyCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-yellow-100 hover:bg-yellow-50 transition-shadow border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
          <Clock className="w-6 h-6 text-yellow-600" />
        </div>

        <span className="border border-gray-300 text-gray-700 px-6 py-2 rounded-full text-sm">
          {job.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{job.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(job.start_date)} - {formatDate(job.end_date)}
          </span>
        </div>
      </div>
    </div>
  );

  const ActiveVacancyCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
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
        <span className="border border-gray-300 text-gray-700 px-6 py-2 rounded-full text-sm">
          {job.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{job.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(job.start_date)} - {formatDate(job.end_date)}
          </span>
        </div>
      </div>
    </div>
  );

  const InactiveVacancyCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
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
        <span className="border border-gray-300 text-gray-700 px-6 py-2 rounded-full text-sm">
          {job.vacancies || 0} vacancies
        </span>
      </div>

      <div className="mb-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
        <p className="text-lg text-gray-600 mb-3">{job.department}</p>

        <div className="flex items-center text-xs text-gray-500 mb-2">
          <Calendar className="w-3 h-3 mr-1" />
          <span>
            {formatDate(job.start_date)} - {formatDate(job.end_date)}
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
              Manage all vacancies with ease. Add, update, activate, or
              deactivate vacancies to keep your organization structured and
              efficient.
            </p>
          </div>

          {hasAddVacancies && (
            <button
              onClick={() => setIsAddVacancyOpen(true)}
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

              return (
                <button
                  key={tab}
                  onClick={() => !isDisabled && setActiveTab(tab)}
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
                  {tab}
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
                onChange={(e) => setSearchTerm(e.target.value)}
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
              {paginatedJobs.map((job) => {
                if (activeTab === "Upcoming Vacancies") {
                  return <UpcomingVacancyCard key={job.id} job={job} />;
                } else if (activeTab === "Active Vacancies") {
                  return <ActiveVacancyCard key={job.id} job={job} />;
                } else if (activeTab === "Inactive Vacancies") {
                  return <InactiveVacancyCard key={job.id} job={job} />;
                }
                return null;
              })}
            </div>

            {/* No results message */}
            {paginatedJobs.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No {activeTab.toLowerCase()} found.
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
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
        // Update the VacancyDetails component call to include the refresh
        callback
        <VacancyDetails
          vacancy={selectedVacancy}
          isOpen={isDetailsModalOpen}
          onClose={handleCloseModal}
          onEdit={handleEditVacancy}
          onCloseVacancy={handleCloseVacancy}
        />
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
        <AddVacancy
          isOpen={isAddVacancyOpen}
          onClose={() => setIsAddVacancyOpen(false)}
          onSave={handleSaveVacancy}
        />
      </div>
    </div>
  );
};

export default VacancyManagement;
