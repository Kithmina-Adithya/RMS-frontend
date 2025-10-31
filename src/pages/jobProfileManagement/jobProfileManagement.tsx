import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  ChevronDown,
} from "lucide-react";

import { authService } from "../../services/auth";
import api from "../../services/api";
import notFound from "../../assets/images/NotFound.png";

// Define a type for job profiles
type JobProfile = {
  id: number;
  title: string;
  department: string;
  department_id: number;
  career_account?: number;
  reporting_job_role?: string;
  skills?: string;
  knowledge?: string;
  values?: string;
  experience?: string;
  certifications?: string;
  no_of_users?: number;
  vacancy_count?: number;
  minimum_carder_amount?: number;
  status: "Pending" | "Active" | "Inactive";
};

// Define a type for departments
type Department = {
  id: number;
  name: string;
};

const JobProfileManagement = () => {
  const [activeTab, setActiveTab] = useState("Active Job Profiles");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const navigate = useNavigate();
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const itemsPerPage = 12; // Changed from 6 to 12

  // Get user's department info for filtering
  const userDepartmentId = currentUser?.department_id;
  const userRoleId = currentUser?.role_id;
  const userRole = currentUser?.role_name;

  // Check if user is Department Head (role_id: 3) or Department User (role_id: 4)
  const isDepartmentSpecificUser = userRoleId === 3 || userRoleId === 4;

  const canViewAllDepartments = ["Admin", "HR"].includes(userRole);

  // Define feature permissions
  const hasAddJobProfiles = allowedFeatureIds.includes("JP001");
  const hasViewPendingJobProfiles = allowedFeatureIds.includes("JP002");
  const hasViewActiveJobProfiles = allowedFeatureIds.includes("JP003");
  const hasViewInactiveJobProfiles = allowedFeatureIds.includes("JP004");

  const [jobProfiles, setJobProfiles] = useState({
    pending: [] as JobProfile[],
    active: [] as JobProfile[],
    inactive: [] as JobProfile[],
  });

  const handleCardClick = (job: JobProfile) => {
    navigate(`/job-profile/${job.id}`, {
      state: { title: job.title },
    });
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
          // Try fetching specific department first
          response = await api.get(`/departments/${userDepartmentId}`);
        } catch (error) {
          console.log(
            "Single department endpoint failed, fetching all and filtering",
            error
          );
          // Fallback: fetch all departments and filter client-side
          response = await api.get("/departments");
        }
      } else {
        // For Admin/HR, fetch all departments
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

      // Check if user is Department Head (role_id: 3) or Department User (role_id: 4)
      if (isDepartmentSpecificUser && userDepartmentId) {
        console.log(
          `User role ID: ${userRoleId} (Department Head: 3, Department User: 4)`
        );
        console.log(`User department ID: ${userDepartmentId}`);
        console.log(
          `Fetching job profiles for department ${userDepartmentId} using /job-profiles/department/${userDepartmentId}`
        );

        // Fetch job profiles for specific department
        response = await api.get(
          `/job-profiles/department/${userDepartmentId}`
        );
      } else {
        // Fetch all job profiles for Admin/HR
        console.log("Fetching all job profiles");
        response = await api.get("/job-profiles");
      }

      console.log("Job Profiles API Response:", response);

      // Handle different response structures
      const rawData = response.data?.data || response.data || [];

      // Ensure data is always an array (handle single object response)
      const data = Array.isArray(rawData) ? rawData : [rawData];

      console.log("Extracted data:", data);
      console.log("Is Array:", Array.isArray(data));

      const pending: JobProfile[] = [];
      const active: JobProfile[] = [];
      const inactive: JobProfile[] = [];

      interface APIJobProfile {
        job_profile_id: number;
        job_profile_title: string;
        department_name: string;
        department_id: number;
        no_of_users?: number;
        status?: string | null;
      }

      data.forEach((job: APIJobProfile) => {
        const jobData: JobProfile = {
          id: job.job_profile_id,
          title: job.job_profile_title,
          department: job.department_name,
          department_id: job.department_id,
          vacancy_count: 0,
          no_of_users: job.no_of_users || 0,
          status: "Active",
        };

        // Filter by department for Department Head (role_id: 3) and Department User (role_id: 4)
        const shouldIncludeJob =
          canViewAllDepartments ||
          !isDepartmentSpecificUser ||
          !userDepartmentId ||
          jobData.department_id === userDepartmentId;

        console.log(
          `Job: ${jobData.title}, Department: ${jobData.department_id}, User Department: ${userDepartmentId}, User Role ID: ${userRoleId}, Is Dept Specific: ${isDepartmentSpecificUser}, Should Include: ${shouldIncludeJob}`
        );

        if (shouldIncludeJob) {
          if (job.status === "pending" || job.status === "Pending") {
            pending.push(jobData);
          } else if (job.status === "active" || job.status === "Active") {
            active.push(jobData);
          } else if (job.status === "inactive" || job.status === "Inactive") {
            inactive.push(jobData);
          }
        }
      });

      console.log(
        `Filtered job profiles - Pending: ${pending.length}, Active: ${active.length}, Inactive: ${inactive.length}`
      );
      setJobProfiles({ pending, active, inactive });
    } catch (error) {
      console.error("Failed to fetch job profiles:", error);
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
      } else if (error instanceof Error) {
        console.error("Error message:", error.message);
      }
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchJobProfiles();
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

  const filteredCounts = {
    pending: filterJobProfiles(jobProfiles.pending).length,
    active: filterJobProfiles(jobProfiles.active).length,
    inactive: filterJobProfiles(jobProfiles.inactive).length,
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

  const getPaginatedJobs = (jobs: JobProfile[]) => {
    const filteredJobs = filterJobProfiles(jobs);
    const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    return { paginatedJobs: filteredJobs.slice(startIdx, endIdx), totalPages };
  };

  // Get current jobs based on active tab
  const getCurrentJobs = () => {
    switch (activeTab) {
      case "Pending Job Profiles":
        return jobProfiles.pending;
      case "Active Job Profiles":
        return jobProfiles.active;
      case "Inactive Job Profiles":
        return jobProfiles.inactive;
      default:
        return [];
    }
  };

  const tabs = [
    "Active Job Profiles",
    "Inactive Job Profiles",
    "Pending Job Profiles",
  ];

  const PendingJobCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-1 ring-yellow-100 hover:bg-yellow-50 transition-shadow"
    >
      <div className="flex items-center mb-4">
        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
          <Clock className="w-6 h-6 text-yellow-600" />
        </div>
      </div>
      <div className="flex-1">
        <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
        <p className="text-lg text-gray-600">{job.department}</p>
      </div>
    </div>
  );

  const ActiveJobCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-6 hover:shadow-md hover:ring-1 ring-green-200 hover:bg-green-50 transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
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
        </div>
      </div>

      <div className="flex-1">
        <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
        <p className="text-lg text-gray-600">{job.department}</p>
      </div>

      <div className="text-sm text-blue-600">
        No of Users - {job.no_of_users}
      </div>
    </div>
  );

  const InactiveJobCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-1 ring-red-200 hover:bg-red-50 transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-red-200 rounded-full flex items-center justify-center mr-4">
            <div className="w-6 h-6 bg-red-200 border border-gray-800 rounded-full flex items-center justify-center">
              <svg
                className="w-3 h-3 text-gray-800"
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
        </div>
      </div>

      <div className="flex-1">
        <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
        <p className="text-lg text-gray-600">{job.department}</p>
      </div>
    </div>
  );

  // Get paginated data for current tab
  const { paginatedJobs, totalPages } = getPaginatedJobs(getCurrentJobs());

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Job Profile
              {isDepartmentSpecificUser && departments.length > 0 && (
                <span className="text-lg font-normal text-gray-600 ml-2">
                  - {departments[0]?.name}
                </span>
              )}
            </h1>
            <p className="text-gray-600">
              Manage {isDepartmentSpecificUser ? "your department" : "all"} job
              profiles with ease. Add, update, activate, or deactivate job
              profiles to keep your organization structured and efficient.
            </p>
          </div>

          {hasAddJobProfiles && (
            <button
              onClick={() => navigate("/job-profile/addjob-profile")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Job Profile</span>
            </button>
          )}
        </div>

        <div className="bg-white shadow-sm px-4 py-4 rounded-xl">
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            {tabs.map((tab) => {
              const isDisabled =
                (tab === "Active Job Profiles" && !hasViewActiveJobProfiles) ||
                (tab === "Inactive Job Profiles" &&
                  !hasViewInactiveJobProfiles) ||
                (tab === "Pending Job Profiles" && !hasViewPendingJobProfiles);

              // Get count for this tab
              const count =
                tab === "Active Job Profiles"
                  ? filteredCounts.active
                  : tab === "Inactive Job Profiles"
                  ? filteredCounts.inactive
                  : filteredCounts.pending;

              return (
                <button
                  key={tab}
                  onClick={() => {
                    if (!isDisabled) {
                      setActiveTab(tab);
                      setCurrentPage(1);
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
                placeholder="Search by Job Profile Name"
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
          <div>
            {/* Pending Job Profiles */}
            {activeTab === "Pending Job Profiles" && (
              <div className="mb-8 bg-white shadow-sm px-4 py-4 rounded-xl ring-2 ring-gray-100">
                <div className="bg-yellow-100 shadow-sm rounded-lg p-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    Pending Job Profiles
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Review pending job profiles
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedJobs.map((job) => (
                    <PendingJobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}

            {/* Active Job Profiles */}
            {activeTab === "Active Job Profiles" && (
              <div className="mb-8 bg-white shadow-sm px-4 py-4 rounded-xl ring-2 ring-gray-100">
                <div className="bg-green-200 shadow-sm rounded-lg p-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    Active Job Profiles
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Review active job profiles
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedJobs.map((job) => (
                    <ActiveJobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}

            {/* Inactive Job Profiles */}
            {activeTab === "Inactive Job Profiles" && (
              <div className="mb-8 bg-white shadow-sm px-4 py-4 rounded-xl ring-2 ring-gray-100">
                <div className="bg-red-200 shadow-sm rounded-lg p-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    Inactive Job Profiles
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Review inactive job profiles
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedJobs.map((job) => (
                    <InactiveJobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}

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
      </div>
    </div>
  );
};

export default JobProfileManagement;
