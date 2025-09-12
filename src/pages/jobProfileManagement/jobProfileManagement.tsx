import React, { useEffect, useState } from "react";
import {
  Search,
  Plus,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Edit3,
} from "lucide-react";

import { authService } from "../../services/auth";
import api from "../../services/api";
import AddJobProfileModal from "./addJobProfile";

// Define a type for job profiles
type JobProfile = {
  id: number;
  title: string;
  department: string;
  vacancies?: number;
  users?: number;
};

const JobProfileManagement = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  // Define feature permissions
  const hasAddJobProfiles = allowedFeatureIds.includes("JP001"); // Can add job profile
  const hasViewPendingJobProfiles = allowedFeatureIds.includes("JP002"); // Can view pending job profiles
  const hasViewActiveJobProfiles = allowedFeatureIds.includes("JP003"); // Can view active job profiles
  const hasViewInactiveJobProfiles = allowedFeatureIds.includes("JP004"); // Can view inactive job profiles
  const hasViewActiveVacancies = allowedFeatureIds.includes("JP005"); // Can view active vacancies
  const hasAddVacancy = allowedFeatureIds.includes("JP006"); // Can add new vacancy
  const hasEditVacancy = allowedFeatureIds.includes("JP007"); // Can edit vacancy
  //const hasActivateRejectPendingJobProfiles =allowedFeatureIds.includes("JP008"); // Can activate/reject pending job profiles
  const hasDeactivateJobProfile = allowedFeatureIds.includes("JP009"); // Can deactivate job profile
  const hasActivateJobProfile = allowedFeatureIds.includes("JP010"); // Can activate job profile
  const hasViewInactiveVacancies = allowedFeatureIds.includes("JP011"); // Can view inactive vacancies

  const [jobProfiles, setJobProfiles] = useState({
    pending: [] as JobProfile[],
    active: [] as JobProfile[],
    inactive: [] as JobProfile[],
  });

  // Fetch job profiles from API
  const fetchJobProfiles = async () => {
    try {
      const response = await api.get("/job-profiles");
      const data = response.data.data;

      // Categorize job profiles
      const pending: JobProfile[] = [];
      const active: JobProfile[] = [];
      const inactive: JobProfile[] = [];

      data.forEach((job: any) => {
        const jobData: JobProfile = {
          id: job.job_profile_id,
          title: job.job_title,
          department: job.department_name,
          vacancies: 0, // Add if your API returns vacancies
          users: 0, // Add if your API returns users
        };

        if (!job.is_approved) pending.push(jobData);
        else if (job.is_approved && job.is_active) active.push(jobData);
        else if (job.is_approved && !job.is_active) inactive.push(jobData);
      });

      setJobProfiles({ pending, active, inactive });
    } catch (error) {
      console.error("Failed to fetch job profiles:", error);
    }
  };

  useEffect(() => {
    fetchJobProfiles();
  }, []);

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  const tabs = ["All", "Active Vacancies", "Inactive Vacancies"];

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Action handlers
  const handleAddVacancy = (job: { title: any; id: number }) => {
    console.log("Adding vacancy for:", job.title);
    // Update the job to have at least 1 vacancy
  };

  const handleEditVacancy = (job: { title: any }) => {
    console.log("Editing vacancy for:", job.title);
    // Implement your edit vacancy logic here
  };

  const handleDeactivateJobProfile = (job: { title: any }) => {
    console.log("Deactivating job profile:", job.title);
    // Implement your deactivate logic here
  };

  const handleActivateJobProfile = (job: { title: any }) => {
  console.log("Activating job profile:", job.title);
  // Implement your API call to activate here
};


  const PendingJobCard: React.FC<{ job: JobProfile }> = ({ job }) => (
    <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-yellow-100 hover:bg-yellow-50 transition-shadow">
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
      <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md hover:ring-2 ring-green-200 hover:bg-green-50 transition-shadow">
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
                onClick={handleMenuClick}
                className="p-2 hover:bg-green-100 rounded-full"
              >
                <MoreVertical className="w-4 h-4 text-gray-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[200px] flex flex-col gap-1">
                  {/* Add or Edit Vacancy */}
                  {hasVacancies
                    ? hasEditVacancy && (
                        <button
                          onClick={handleEditVacancyClick}
                          className="flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-100"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Edit Vacancy</span>
                        </button>
                      )
                    : hasAddVacancy && (
                        <button
                          onClick={handleAddVacancyClick}
                          className="flex items-center gap-3 px-3 py-2 text-sm rounded w-full border border-gray-200 rounded-lg px-3 py-1 hover:bg-gray-100"
                        >
                          <span>Add Vacancy</span>
                        </button>
                      )}

                  {/* Deactivate Job Profile - Only show if no vacancies */}
                  {canDeactivate && (
                    <button
                      onClick={handleDeactivateClick}
                      className="bg-red-50 flex items-center gap-3 px-3 py-2 text-sm text-red-600 rounded w-full border border-red-200 rounded-lg px-3 py-1 hover:bg-red-100"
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

        {/* Click outside to close menu */}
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
    <div className="bg-white rounded-2xl shadow-sm p-5 hover:shadow-md hover:ring-2 ring-red-200 hover:bg-red-50 transition-shadow">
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
            onClick={handleMenuClick}
            className="p-2 hover:bg-red-100 rounded-full"
          >
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[200px] flex flex-col gap-1">
              {hasActivateJobProfile && (
                <button
                  onClick={handleActivateClick}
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

      {/* Click outside to close menu */}
      {showMenu && (
        <div className="fixed inset-0 z-0" onClick={() => setShowMenu(false)} />
      )}
    </div>
  );
};


  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Job Profile
            </h1>
            <p className="text-gray-600">
              Manage all job profiles with ease. Add, update, activate, or
              deactivate job profiles to keep your organization structured and
              efficient.
            </p>
          </div>

          {hasAddJobProfiles && (
            <button
              onClick={() => setIsModalOpen(true)} // 👉 Open modal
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
              // Determine if the tab should be disabled
              const isDisabled =
                (tab === "Active Vacancies" && !hasViewActiveVacancies) ||
                (tab === "Inactive Vacancies" && !hasViewInactiveVacancies);

              return (
                <button
                  key={tab}
                  onClick={() => !isDisabled && setActiveTab(tab)} // only allow click if not disabled
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  } ${
                    isDisabled
                      ? "opacity-50 cursor-not-allowed hover:text-gray-600"
                      : ""
                  }`}
                  disabled={isDisabled} // disables native button interactions
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Search and Filter */}
          <div className="flex items-center space-x-4 mb-8">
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
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center text-gray-500 focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
            >
              <option value="" disabled hidden>
                Job Profile Status
              </option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Pending">Pending</option>
            </select>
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
                  {jobProfiles.pending
                    .filter((job) =>
                      job.title.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((job) => (
                      <PendingJobCard key={job.id} job={job} />
                    ))}
                </div>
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
                  {jobProfiles.active
                    .filter((job) =>
                      job.title.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((job) => (
                      <ActiveJobCard key={job.id} job={job} />
                    ))}
                </div>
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
                  {jobProfiles.inactive
                    .filter((job) =>
                      job.title.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((job) => (
                      <InactiveJobCard key={job.id} job={job} />
                    ))}
                </div>
              </div>
            )}

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <button className="flex items-center text-gray-500 hover:text-gray-700">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>

            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {page === 5 ? "..." : page}
                </button>
              ))}
              <span className="text-gray-500">40</span>
            </div>

            <button className="flex items-center text-gray-500 hover:text-gray-700">
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

        {/* 👉 AddJobProfileModal */}
        <AddJobProfileModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={fetchJobProfiles} // Refresh job profiles after adding
        />
      </div>
    </div>
  );
};

export default JobProfileManagement;
