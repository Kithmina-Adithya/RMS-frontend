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

// Define a type for departments
type Department = {
  id: number;
  name: string;
};

const CandidateManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [, setUserDepartmentName] = useState<string>("");
  const [openDepartmentDropdown, setOpenDepartmentDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasUploadApplications = allowedFeatureIds.includes("CM001");

  const userDepartmentId = currentUser?.department_id;
  const userRoleId = currentUser?.role_id;

  const isDepartmentSpecificUser = userRoleId === 3 || userRoleId === 4;

  const itemsPerPage = 12;

  const candidates = [
    {
      id: 1,
      title: "Software Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Mihirini Adithya", "Gasneth Kaveesha"] },
        {
          name: "Interviewers",
          users: ["Mihirini Adithya", "Gasneth Kaveesha"],
        },
      ],
    },
    {
      id: 2,
      title: "Software Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Effective Adithya", "Raveeth Kaluwa"] },
        {
          name: "Interviewers",
          users: ["Mihirini Adithya", "Gasneth Kaveesha"],
        },
      ],
    },
    {
      id: 3,
      title: "HR Manager",
      department: "HR Department",
      department_id: 2,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Mihirini Adithya", "Gasneth Kaveesha"] },
        {
          name: "Interviewers",
          users: ["Mihirini Adithya", "Gasneth Kaveesha"],
        },
      ],
    },
    {
      id: 4,
      title: "Marketing Specialist",
      department: "Marketing Department",
      department_id: 3,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Mihirini Adithya", "Gasneth Kaveesha"] },
        {
          name: "Interviewers",
          users: ["Effective Adithya", "Raveeth Kaluwa"],
        },
      ],
    },
    {
      id: 5,
      title: "Software Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Mihirini Adithya", "Raveeth Kaluwa"] },
        {
          name: "Interviewers",
          users: ["Mihirini Adithya", "Gasneth Kaveesha"],
        },
      ],
    },
    {
      id: 6,
      title: "Software Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 45,
      stages: [
        { name: "Selectors", users: ["Effective Adithya", "Raveeth Kaluwa"] },
        {
          name: "Interviewers",
          users: ["Mihirini Adithya", "Nicholas Premal"],
        },
      ],
    },
    {
      id: 7,
      title: "Data Analyst",
      department: "Software Development Department",
      department_id: 1,
      progress: 60,
      stages: [
        { name: "Selectors", users: ["John Doe", "Jane Smith"] },
        { name: "Interviewers", users: ["Alice Johnson", "Bob Wilson"] },
      ],
    },
    {
      id: 8,
      title: "Product Manager",
      department: "HR Department",
      department_id: 2,
      progress: 30,
      stages: [
        { name: "Selectors", users: ["Sarah Lee", "Michael Brown"] },
        { name: "Interviewers", users: ["Emma Davis", "Chris Martin"] },
      ],
    },
    {
      id: 9,
      title: "UX Designer",
      department: "Marketing Department",
      department_id: 3,
      progress: 75,
      stages: [
        { name: "Selectors", users: ["Tom Harris", "Lisa White"] },
        { name: "Interviewers", users: ["David Clark", "Nancy Green"] },
      ],
    },
    {
      id: 10,
      title: "DevOps Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 50,
      stages: [
        { name: "Selectors", users: ["Mark Taylor", "Susan Anderson"] },
        { name: "Interviewers", users: ["Paul Thomas", "Rachel Moore"] },
      ],
    },
    {
      id: 11,
      title: "Business Analyst",
      department: "HR Department",
      department_id: 2,
      progress: 40,
      stages: [
        { name: "Selectors", users: ["Kevin Martinez", "Laura Jackson"] },
        { name: "Interviewers", users: ["Daniel White", "Michelle Lee"] },
      ],
    },
    {
      id: 12,
      title: "Content Writer",
      department: "Marketing Department",
      department_id: 3,
      progress: 55,
      stages: [
        { name: "Selectors", users: ["Steven Garcia", "Amanda Lopez"] },
        { name: "Interviewers", users: ["Robert Hill", "Jennifer Scott"] },
      ],
    },
    {
      id: 13,
      title: "QA Engineer",
      department: "Software Development Department",
      department_id: 1,
      progress: 65,
      stages: [
        { name: "Selectors", users: ["Brian Adams", "Carol Baker"] },
        { name: "Interviewers", users: ["Eric Nelson", "Linda Carter"] },
      ],
    },
  ];

  // Fetch departments from API
  const fetchDepartments = async () => {
    try {
      let response;

      if (isDepartmentSpecificUser && userDepartmentId) {
        try {
          response = await api.get(`/departments/${userDepartmentId}`);
        } catch (error) {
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

      const validDepartments = departmentData
        .filter(
          (dept: any) => dept && dept.department_id && dept.department_name
        )
        .map((dept: any) => ({
          id: dept.department_id,
          name: dept.department_name,
        }));

      setDepartments(validDepartments);

      if (isDepartmentSpecificUser && userDepartmentId) {
        const userDept = validDepartments.find(
          (d) => d.id === userDepartmentId
        );
        if (userDept) {
          setDepartmentFilter(userDept.id.toString());
          setUserDepartmentName(userDept.name);
        }
      }
    } catch (error) {
      console.error("Failed to fetch departments:", error);

      const uniqueDepartments = candidates
        .filter(
          (cand, index, self) =>
            cand.department_id &&
            self.findIndex((c) => c.department_id === cand.department_id) ===
              index
        )
        .map((cand) => ({ id: cand.department_id, name: cand.department }));

      setDepartments(uniqueDepartments);

      if (isDepartmentSpecificUser && userDepartmentId) {
        const userDept = uniqueDepartments.find(
          (d) => d.id === userDepartmentId
        );
        if (userDept) {
          setDepartmentFilter(userDept.id.toString());
          setUserDepartmentName(userDept.name);
        }
      }
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleReset = () => {
    setSearchTerm("");
    if (isDepartmentSpecificUser && userDepartmentId) {
      setDepartmentFilter(userDepartmentId.toString());
    } else {
      setDepartmentFilter("");
    }
    setCurrentPage(1);
  };

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch = candidate.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    let matchesDepartment = true;
    if (isDepartmentSpecificUser && userDepartmentId) {
      matchesDepartment = candidate.department_id === userDepartmentId;
    } else if (departmentFilter) {
      matchesDepartment =
        candidate.department_id.toString() === departmentFilter;
    }
    return matchesSearch && matchesDepartment;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedCandidates = filteredCandidates.slice(startIdx, endIdx);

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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Candidates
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
              {departmentFilter
                ? departments.find(
                    (dept) => dept.id === Number(departmentFilter)
                  )?.name
                : "Department Name"}
              <ChevronDown className="w-4 h-4 ml-2" />
            </button>

            {!isDepartmentSpecificUser && openDepartmentDropdown && (
              <div className="absolute mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg z-20">
                {departments.map((dept) => (
                  <div
                    key={dept.id}
                    onClick={() => {
                      setDepartmentFilter(dept.id.toString());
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
        
        <div
          onClick={() => navigate("/candidates/candidatesDetails")}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"
        >
          {paginatedCandidates.length > 0 ? (
            paginatedCandidates.map((candidate) => (
              <div
                key={candidate.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
              >
                {/* Header with badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-base font-bold text-gray-900 mb-1">
                      {candidate.title}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {candidate.department}
                    </p>
                  </div>
                  <span className="bg-green-500 text-white text-xs px-6 py-1 rounded-md font-medium">
                    Active
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-gray-900">
                      {candidate.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${candidate.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stages */}
                <div className="space-y-3">
                  {candidate.stages.map((stage, idx) => (
                    <div
                      key={idx}
                      className="shadow-sm border border-gray-200 pt-3 p-2 rounded-lg"
                    >
                      <h3 className="text-xs font-semibold text-gray-900 mb-2">
                        {stage.name}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {stage.users.map((user, userIdx) => (
                          <span key={userIdx} className="text-xs text-gray-600">
                            • {user}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
              <img
                src={notFound}
                alt="No Results"
                className="w-32 h-32 object-cover mb-4"
              />
              <h1 className="text-black font-bold text-xl">
                No candidates found.
              </h1>
              <p className="text-black">
                We couldn't find what you searched for. Try searching again.
              </p>
            </div>
          )}
        </div>
        

        {/* Pagination */}
        {totalPages > 0 && filteredCandidates.length > 0 && (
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
  );
};

export default CandidateManagement;
