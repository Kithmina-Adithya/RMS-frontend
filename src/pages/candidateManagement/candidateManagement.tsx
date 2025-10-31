import { useState, useEffect } from "react";
import {
  Search,
  RotateCcw,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import notFound from "../../assets/images/NotFound.png";
import { useNavigate } from "react-router-dom";

type Department = {
  id: number;
  name: string;
};

type Vacancy = {
  vacancy_id: number;
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
  department_id: number;
  carder_amount: number;
  count: number;
  start_date: string;
  end_date: string;
  status: string;
  selectors: Array<{
    id: number;
    name: string;
  }>;
  interviewers: Array<{
    id: number;
    name: string;
  }>;
  vacancy_completion: number;
};

const CandidateManagement = () => {
  const [activeTab, setActiveTab] = useState("Active Vacancies");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasUploadApplications = allowedFeatureIds.includes("CM001");

  const userDepartmentId = currentUser?.department_id;
  const userRoleId = currentUser?.role_id;
  const userId = currentUser?.id;

  const isDepartmentSpecificUser = userRoleId === 3 || userRoleId === 4;

  // Helper function to check if user can access a vacancy
  const canAccessVacancy = (vacancy: Vacancy): boolean => {
    const isSelector = vacancy.selectors?.some(
      (selector) => selector.id === userId
    );
    const isInterviewer = vacancy.interviewers?.some(
      (interviewer) => interviewer.id === userId
    );

    if (userRoleId === 2 || userRoleId === 3 || userRoleId === 1) {
      return true;
    }

    if (userRoleId === 4) {
      return isSelector || isInterviewer;
    }

    return false;
  };

  const itemsPerPage = 12;

  // Fetch vacancies from API
  const fetchVacancies = async () => {
    try {
      setLoading(true);
      let response;

      if (isDepartmentSpecificUser && userDepartmentId) {
        response = await api.get(
          `/vacancy/candidate/active/department/${userDepartmentId}`
        );
      } else {
        response = await api.get("/vacancy/candidate/all");
      }

      if (response.data && response.data.data) {
        const vacanciesData = Array.isArray(response.data.data)
          ? response.data.data
          : [response.data.data];

        let filteredVacancies = vacanciesData;
        if (isDepartmentSpecificUser && userDepartmentId) {
          filteredVacancies = vacanciesData.filter(
            (vacancy: Vacancy) => vacancy.department_id === userDepartmentId
          );
        }

        setVacancies(filteredVacancies);

        const uniqueDepts = Array.from(
          new Set(
            filteredVacancies.map((vacancy: Vacancy) => vacancy.department_name)
          )
        );

        const deptArray = uniqueDepts.map((dept, idx) => ({
          id: idx + 1,
          name: dept as string,
        }));
        setDepartments(deptArray);
      }
    } catch (error) {
      console.error("Failed to fetch vacancies:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments from API
  const fetchDepartments = async () => {
    try {
      let response;

      if (isDepartmentSpecificUser && userDepartmentId) {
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

      let departmentData: any[] = [];

      if (response.data) {
        if (Array.isArray(response.data)) {
          departmentData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          departmentData = response.data.data;
        } else if (response.data.department_id) {
          departmentData = [response.data];
        }
      }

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
      }

      setDepartments(validDepartments);

      if (
        isDepartmentSpecificUser &&
        userDepartmentId &&
        validDepartments.length > 0
      ) {
        setDepartmentFilter(validDepartments[0].name);
      }
    } catch (error) {
      console.error("Failed to fetch departments:", error);
    }
  };

  useEffect(() => {
    fetchVacancies();
    fetchDepartments();
  }, []);

  const handleReset = () => {
    setSearchTerm("");
    if (isDepartmentSpecificUser && userDepartmentId) {
      const userDept = departments.find((d) => d.id === userDepartmentId);
      if (userDept) {
        setDepartmentFilter(userDept.name);
      }
    } else {
      setDepartmentFilter("");
    }
    setCurrentPage(1);
  };

  const filteredVacancies = vacancies.filter((vacancy) => {
    const matchesSearch = vacancy.job_profile_title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    let matchesDepartment = true;

    if (isDepartmentSpecificUser && userDepartmentId) {
      matchesDepartment = vacancy.department_id === userDepartmentId;
    } else if (departmentFilter) {
      matchesDepartment = vacancy.department_name === departmentFilter;
    }

    // Filter by tab
    let matchesTab = true;
    if (activeTab === "Active Vacancies") {
      matchesTab = vacancy.status === "Active";
    } else if (activeTab === "Closed Vacancies") {
      matchesTab = vacancy.status === "Closed" || vacancy.status === "Inactive";
    }

    return matchesSearch && matchesDepartment && matchesTab;
  });

  // Calculate counts for each tab
  const activeCount = vacancies.filter((v) => {
    const matchesDept = isDepartmentSpecificUser && userDepartmentId
      ? v.department_id === userDepartmentId
      : departmentFilter ? v.department_name === departmentFilter : true;
    return v.status === "Active" && matchesDept && 
      v.job_profile_title.toLowerCase().includes(searchTerm.toLowerCase());
  }).length;

  const closedCount = vacancies.filter((v) => {
    const matchesDept = isDepartmentSpecificUser && userDepartmentId
      ? v.department_id === userDepartmentId
      : departmentFilter ? v.department_name === departmentFilter : true;
    return (v.status === "Closed" || v.status === "Inactive") && matchesDept && 
      v.job_profile_title.toLowerCase().includes(searchTerm.toLowerCase());
  }).length;

  // Pagination logic
  const totalPages = Math.ceil(filteredVacancies.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedVacancies = filteredVacancies.slice(startIdx, endIdx);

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

  const tabs = ["Active Vacancies", "Closed Vacancies"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Candidates
              {isDepartmentSpecificUser && departments.length > 0 && (
                <span className="text-lg font-normal text-gray-600 ml-2">
                  - {departments[0]?.name}
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-600">
              Manage and review all candidates under your assigned vacancies.
              Upload applications, track statuses, and collaborate with
              selectors and interviewers.
            </p>
          </div>

          {hasUploadApplications && (
            <button
              onClick={() => navigate("/candidates/upload-applications")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Applications</span>
            </button>
          )}
        </div>

        <div className="bg-white shadow-sm px-4 py-4 rounded-xl">
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            {tabs.map((tab) => {
              const count = tab === "Active Vacancies" ? activeCount : closedCount;

              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                    activeTab === tab
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {tab} <span>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Department Filter */}
            <div className="relative custom-dropdown min-w-[210px]">
              <button
                onClick={() => setOpenDepartmentDropdown(!openDepartmentDropdown)}
                disabled={isDepartmentSpecificUser}
                className={`w-full text-left px-3 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex justify-between items-center focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none ${
                  isDepartmentSpecificUser
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-500"
                }`}
              >
                {departmentFilter || "All Departments"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </button>

              {!isDepartmentSpecificUser && openDepartmentDropdown && (
                <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                  <div
                    onClick={() => {
                      setDepartmentFilter("");
                      setOpenDepartmentDropdown(false);
                      setCurrentPage(1);
                    }}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer rounded-md"
                  >
                    All Departments
                  </div>
                  {departments.map((dept) => (
                    <div
                      key={dept.id}
                      onClick={() => {
                        setDepartmentFilter(dept.name);
                        setOpenDepartmentDropdown(false);
                        setCurrentPage(1);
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
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                       rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {/* Candidate Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {loading ? (
              <div className="col-span-full flex justify-center items-center py-12">
                <p className="text-gray-500">Loading vacancies...</p>
              </div>
            ) : paginatedVacancies.length > 0 ? (
              paginatedVacancies.map((vacancy) => {
                const hasAccess = canAccessVacancy(vacancy);

                return (
                  <div
                    key={vacancy.vacancy_id}
                    onClick={() => {
                      if (hasAccess) {
                        navigate(
                          `/candidates/candidatesDetails/${vacancy.vacancy_id}`,
                          {
                            state: {
                              vacancyId: vacancy.vacancy_id,
                              jobProfileTitle: vacancy.job_profile_title,
                            },
                          }
                        );
                      }
                    }}
                    className={`bg-white rounded-lg shadow-sm border border-gray-200 p-5 transition-shadow ${
                      hasAccess
                        ? `hover:shadow-md cursor-pointer ${
                            vacancy.status === "Active"
                              ? "hover:ring-1 hover:ring-green-200"
                              : "hover:ring-1 hover:ring-red-200"
                          }`
                        : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    {/* Header with badge */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h2 className="text-base font-bold text-gray-900 mb-1">
                          {vacancy.job_profile_title}
                        </h2>
                        <p className="text-xs text-gray-500">
                          {vacancy.department_name}
                        </p>
                      </div>
                      <span className={`text-white text-xs px-6 py-1 rounded-md font-medium ${
                        vacancy.status === "Active" ? "bg-green-500" : "bg-red-400"
                      }`}>
                        {vacancy.status}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-semibold text-gray-900">
                          {vacancy.vacancy_completion}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${vacancy.vacancy_completion}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Vacancy Info */}
                    <div className="space-y-3">
                      <div className="shadow-sm border border-gray-200 pt-3 p-2 rounded-lg">
                        <h3 className="text-xs font-semibold text-gray-900 mb-2">
                          Selectors
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {vacancy.selectors && vacancy.selectors.length > 0 ? (
                            vacancy.selectors.map((selector, idx) => (
                              <span key={idx} className="text-xs text-gray-600">
                                • {selector.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">
                              No selectors assigned
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shadow-sm border border-gray-200 pt-3 p-2 rounded-lg">
                        <h3 className="text-xs font-semibold text-gray-900 mb-2">
                          Interviewers
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {vacancy.interviewers &&
                          vacancy.interviewers.length > 0 ? (
                            vacancy.interviewers.map((interviewer, idx) => (
                              <span key={idx} className="text-xs text-gray-600">
                                • {interviewer.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-400">
                              No interviewers assigned
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-12">
                <img
                  src={notFound}
                  alt="No Results"
                  className="w-32 h-32 object-cover mb-4"
                />
                <h1 className="text-black font-bold text-xl">
                  No vacancies found.
                </h1>
                <p className="text-black">
                  We couldn't find what you searched for. Try searching again.
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 0 && filteredVacancies.length > 0 && (
            <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-gray-200 rounded-lg shadow-sm">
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

export default CandidateManagement;