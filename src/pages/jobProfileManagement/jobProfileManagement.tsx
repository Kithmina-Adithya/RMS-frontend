import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Edit3,
  ChevronDown,
} from "lucide-react";

import { authService } from "../../services/auth";
import api from "../../services/api";
import ActivateDeactivateJobProfile from "./activateDeactivateJobProfile";

// Define a type for job profiles
type JobProfile = {
  id: number;
  title: string;
  department: string;
  department_id: number;
  status: "Active" | "Deactive";
  vacancies?: number;
  users?: number;
};

// Define a type for departments
type Department = {
  id: number;
  name: string;
};

const JobProfileManagement = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);
  const [openStatusDropdown, setOpenStatusDropdown] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const itemsPerPage = 6;

  // Get user's department info for filtering
  const userDepartmentId = currentUser?.department_id;
  const userRole = currentUser?.role_name;

  const isDepartmentSpecificUser =
    userRole === "Department_User" || userRole === "Department_Head";

  const canViewAllDepartments = ["Admin", "HR"].includes(userRole);

  const [selectedJobProfileId, setSelectedJobProfileId] = useState<
    number | null
  >(null);
  const [isActivateDeactivateModalOpen, setIsActivateDeactivateModalOpen] =
    useState(false);

  // Define feature permissions
  const hasAddJobProfiles = allowedFeatureIds.includes("JP001");
  const hasViewPendingJobProfiles = allowedFeatureIds.includes("JP002");
  const hasViewActiveJobProfiles = allowedFeatureIds.includes("JP003");
  const hasViewInactiveJobProfiles = allowedFeatureIds.includes("JP004");
  const hasViewActiveVacancies = allowedFeatureIds.includes("JP005");
  const hasAddVacancy = allowedFeatureIds.includes("JP006");
  const hasEditVacancy = allowedFeatureIds.includes("JP007");
  const hasDeactivateJobProfile = allowedFeatureIds.includes("JP009");
  const hasActivateJobProfile = allowedFeatureIds.includes("JP010");
  const hasViewInactiveVacancies = allowedFeatureIds.includes("JP011");

  const [jobProfiles, setJobProfiles] = useState({
    pending: [] as JobProfile[],
    active: [] as JobProfile[],
    inactive: [] as JobProfile[],
  });

  const handleCardClick = (job: JobProfile) => {
    navigate(`/job-profile/${job.id}`, {
      state: { title: job.title }, // 👈 send title here
    });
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

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("");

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

  const tabs = ["All", "Active Vacancies", "Inactive Vacancies"];

  // Action handlers
  const handleAddVacancy = (job: { title: any; id: number }) => {
    console.log("Adding vacancy for:", job.title);
  };

  const handleEditVacancy = (job: { title: any }) => {
    console.log("Editing vacancy for:", job.title);
  };

  const handleDeactivateJobProfile = (job: JobProfile) => {
    setSelectedJobProfileId(job.id);
    setIsActivateDeactivateModalOpen(true);
  };

  const handleActivateJobProfile = (job: JobProfile) => {
    setSelectedJobProfileId(job.id);
    setIsActivateDeactivateModalOpen(true);
  };

  const handleJobProfileStatusUpdate = (
    jobProfileId: number,
    newStatus: "Active" | "Deactive"
  ) => {
    setJobProfiles((prev) => {
      const updateStatus = (jobs: JobProfile[]) =>
        jobs.map((job) =>
          job.id === jobProfileId ? { ...job, status: newStatus } : job
        );

      return {
        pending: updateStatus(prev.pending),
        active: updateStatus(prev.active),
        inactive: updateStatus(prev.inactive),
      };
    });

    setSuccessMessage(
      newStatus === "Active"
        ? "Job profile activated successfully."
        : "Job profile deactivated successfully."
    );

    setTimeout(() => setSuccessMessage(null), 3000);

    fetchJobProfiles();
  };

  const PendingJobCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div
      onClick={() => handleCardClick(job)}
      className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-yellow-100 hover:bg-yellow-50 transition-shadow"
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

  const ActiveJobCard: React.FC<{ job: JobProfile }> = ({ job }) => {
    const [showMenu, setShowMenu] = useState(false);

    const hasVacancies = job.vacancies && job.vacancies > 0;
    const canDeactivate = hasDeactivateJobProfile && !hasVacancies;

    const handleMenuClick = () => {
      setShowMenu(!showMenu);
    };

    const handleAddVacancyClick = () => {
      setShowMenu(false);
      handleAddVacancy(job);
    };

    const handleEditVacancyClick = () => {
      setShowMenu(false);
      handleEditVacancy(job);
    };

    const handleDeactivateClick = () => {
      setShowMenu(false);
      handleDeactivateJobProfile(job);
    };

    return (
      <div
        onClick={() => !showMenu && handleCardClick(job)}
        className="cursor-pointer bg-white rounded-2xl shadow-sm p-6 hover:shadow-md hover:ring-2 ring-green-200 hover:bg-green-50 transition-shadow"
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

          <div className="flex items-center space-x-4">
            {hasVacancies ? (
              <span className="border border-gray-300 text-gray-700 px-6 py-2 rounded-full text-sm">
                {job.vacancies} Vacancies
              </span>
            ) : null}

            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleMenuClick();
                }}
                className="p-2 hover:bg-green-100 rounded-full"
              >
                <MoreVertical className="w-4 h-4 text-gray-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[200px] flex flex-col gap-1">
                  {hasVacancies
                    ? hasEditVacancy && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditVacancyClick();
                          }}
                          className="flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 hover:bg-gray-100"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Edit Vacancy</span>
                        </button>
                      )
                    : hasAddVacancy && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddVacancyClick();
                          }}
                          className="flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 hover:bg-gray-100"
                        >
                          <span>Add Vacancy</span>
                        </button>
                      )}

                  {canDeactivate && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeactivateClick();
                      }}
                      className="bg-red-50 flex items-center gap-3 px-3 py-2 text-sm text-red-600 rounded w-full border border-red-200 hover:bg-red-100"
                    >
                      Deactivate Job Profile
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
          <p className="text-lg text-gray-600">{job.department}</p>
        </div>

        <div className="text-sm text-blue-600">No of Users - {job.users}</div>

        {showMenu && (
          <div
            className="fixed inset-0 z-0"
            onClick={() => setShowMenu(false)}
          />
        )}
      </div>
    );
  };

  const InactiveJobCard: React.FC<{ job: JobProfile }> = ({ job }) => {
    const [showMenu, setShowMenu] = useState(false);

    const handleMenuClick = () => setShowMenu(!showMenu);

    const handleActivateClick = () => {
      setShowMenu(false);
      handleActivateJobProfile(job);
    };

    return (
      <div
        onClick={() => !showMenu && handleCardClick(job)}
        className="cursor-pointer bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-red-200 hover:bg-red-50 transition-shadow"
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

          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleMenuClick();
              }}
              className="p-2 hover:bg-red-100 rounded-full"
            >
              <MoreVertical className="w-4 h-4 text-gray-400" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[200px] flex flex-col gap-1">
                {hasActivateJobProfile && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleActivateClick();
                    }}
                    className="bg-blue-50 flex items-center gap-3 px-3 py-2 text-sm text-blue-600 rounded w-full border border-blue-200 hover:bg-blue-100"
                  >
                    Activate Job Profile
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900">{job.title}</h3>
          <p className="text-lg text-gray-600">{job.department}</p>
        </div>

        {showMenu && (
          <div
            className="fixed inset-0 z-0"
            onClick={() => setShowMenu(false)}
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {successMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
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
                (tab === "Active Vacancies" && !hasViewActiveVacancies) ||
                (tab === "Inactive Vacancies" && !hasViewInactiveVacancies);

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
                placeholder="Search by Job Profile Name"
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
                  <div
                    onClick={() => {
                      setDepartmentFilter("");
                      setOpenDepartmentDropdown(false);
                    }}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                  >
                    All Departments
                  </div>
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

            {/* Status Filter - Custom Dropdown */}
            <div className="relative custom-dropdown min-w-[120px]">
              <button
                onClick={() => setOpenStatusDropdown(!openStatusDropdown)}
                className="w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center text-gray-500 focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
              >
                {statusFilter || "Job Profile Status"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </button>
              {openStatusDropdown && (
                <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                  {["Active", "Inactive", "Pending"].map((status) => (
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

            <button
              onClick={resetFilters}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                       rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>

          {/* Pending Job Profiles */}
          {hasViewPendingJobProfiles &&
            (statusFilter === "" || statusFilter === "Pending") && (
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
                  {filterJobProfiles(jobProfiles.pending).map((job) => (
                    <PendingJobCard key={job.id} job={job} />
                  ))}
                </div>
                {filterJobProfiles(jobProfiles.pending).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No pending job profiles found.
                  </div>
                )}
              </div>
            )}

          {/* Active Job Profiles */}
          {hasViewActiveJobProfiles &&
            (statusFilter === "" || statusFilter === "Active") && (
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
                  {filterJobProfiles(jobProfiles.active).map((job) => (
                    <ActiveJobCard key={job.id} job={job} />
                  ))}
                </div>
                {filterJobProfiles(jobProfiles.active).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No active job profiles found.
                  </div>
                )}
              </div>
            )}

          {/* Inactive Job Profiles */}
          {hasViewInactiveJobProfiles &&
            (statusFilter === "" || statusFilter === "Inactive") && (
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
                  {filterJobProfiles(jobProfiles.inactive).map((job) => (
                    <InactiveJobCard key={job.id} job={job} />
                  ))}
                </div>
                {filterJobProfiles(jobProfiles.inactive).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No inactive job profiles found.
                  </div>
                )}
              </div>
            )}

          {/* Pagination */}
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
              {getPageNumbers(
                currentPage,
                getPaginatedJobs(jobProfiles.active).totalPages
              ).map((page, idx) =>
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
                setCurrentPage((prev) =>
                  Math.min(
                    prev + 1,
                    getPaginatedJobs(jobProfiles.active).totalPages
                  )
                )
              }
              disabled={
                currentPage === getPaginatedJobs(jobProfiles.active).totalPages
              }
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

        {isActivateDeactivateModalOpen && selectedJobProfileId && (
          <ActivateDeactivateJobProfile
            jobProfileId={selectedJobProfileId}
            jobProfiles={[
              ...jobProfiles.pending,
              ...jobProfiles.active,
              ...jobProfiles.inactive,
            ]}
            onClose={() => setIsActivateDeactivateModalOpen(false)}
            onJobProfileStatusUpdate={handleJobProfileStatusUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default JobProfileManagement;
