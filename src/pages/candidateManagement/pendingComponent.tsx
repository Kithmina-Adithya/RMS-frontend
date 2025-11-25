import { useState, useEffect } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  FileCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";

type SelectorDetail = {
  selector_id: number;
  selector_name: string;
  selector_email: string;
};

type Candidate = {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
  selector_details: SelectorDetail[];
  AI_score: number;
};

type PendingComponentProps = {
  vacancyId: string | undefined;
  jobProfileTitle: string;
  jobProfileId?: number;
  onDataStatusChange?: (hasData: boolean) => void;
};

const PendingComponent: React.FC<PendingComponentProps> = ({
  vacancyId,
  jobProfileTitle,
  jobProfileId,
  onDataStatusChange,
}) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSelector, setSelectedSelector] = useState("All Selectors");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [assigningCVs, setAssigningCVs] = useState(false);
  
  // Notification state
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">("success");

  const itemsPerPage = 10;
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

   const isHR = currentUser?.role_id === 2;

  // Show notification function
  const showNotificationBanner = (message: string, type: "success" | "error") => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  /** Fetch pending candidates */
  const fetchPendingCandidates = async () => {
    console.log("currentUser object:", currentUser);
    console.log("user_id:", currentUser?.id);

    if (!vacancyId) {
      console.warn("vacancyId is missing");
      setError("Vacancy ID is required");
      return;
    }

    if (!currentUser || !currentUser.id) {
      console.warn("currentUser or id is missing:", currentUser);
      setError("User not authenticated");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log("Fetching with params:", {
        vacancy_id: vacancyId,
        userId: currentUser.id,
      });

      const response = await api.post("/candidates/all", {
        vacancy_id: vacancyId,
        userId: currentUser.id,
      });

      console.log("API Response:", response.data);

      if (response.data?.success && response.data?.data?.Pending) {
        const hasData = response.data.data.Pending.length > 0;
        setCandidates(response.data.data.Pending);
        console.log("Candidates loaded:", response.data.data.Pending);
        onDataStatusChange?.(hasData);
      } else {
        console.warn("Unexpected response structure:", response.data);
        setCandidates([]);
        setError("No candidates found or invalid response");
        onDataStatusChange?.(false);
      }
    } catch (error: any) {
      console.error("Error fetching candidates:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch candidates";
      setError(errorMsg);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vacancyId && currentUser?.id) {
      fetchPendingCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  /** Handle auto-assign CVs */
  const handleAssignCVs = async () => {
    // Debug logging
    console.log("Assignment info:", {
      vacancyId,
      jobProfileId,
      userId: currentUser?.id,
    });

    if (!vacancyId) {
      setError("Vacancy ID is missing");
      showNotificationBanner("Vacancy ID is required", "error");
      return;
    }
    
    if (!jobProfileId) {
      setError("Job Profile ID is missing - please pass it as a prop");
      showNotificationBanner("Job Profile ID is required. Please pass it to the component.", "error");
      return;
    }
    
    if (!currentUser?.id) {
      setError("User ID is missing - user not authenticated");
      showNotificationBanner("User not authenticated", "error");
      return;
    }

    try {
      setAssigningCVs(true);
      setError(null);

      const response = await api.post("/vacancy/auto-assign", {
        performedByUserId: currentUser.id,
        vacancy_id: parseInt(vacancyId),
        job_profile_id: jobProfileId,
      });

      console.log("Auto-assign response:", response.data);

      if (response.data?.success) {
        // Get the success message from backend or use default
        const successMessage = response.data?.message || "CVs assigned successfully!";
        showNotificationBanner(successMessage, "success");
        
        // Refresh the candidates list after assignment
        await fetchPendingCandidates();
      } else {
        const errorMessage = response.data?.message || "Failed to assign CVs";
        setError(errorMessage);
        showNotificationBanner(errorMessage, "error");
      }
    } catch (error: any) {
      console.error("Error assigning CVs:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to assign CVs";
      setError(errorMsg);
      showNotificationBanner(errorMsg, "error");
    } finally {
      setAssigningCVs(false);
    }
  };

  /** Reset search and filter */
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedSelector("All Selectors");
    setCurrentPage(1);
  };

  /** Filtering logic */
  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch = candidate.candidate_name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesSelector =
      selectedSelector === "All Selectors" ||
      candidate.selector_details?.some(
        (sel) => sel.selector_name === selectedSelector
      );

    return matchesSearch && matchesSelector;
  });

  /** Pagination logic */
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedCandidates = filteredCandidates.slice(
    startIdx,
    startIdx + itemsPerPage
  );

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxPages = Math.min(5, totalPages);
    for (let i = 1; i <= maxPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  /** Get unique selectors for dropdown */
  const uniqueSelectors = Array.from(
    new Set(
      candidates.flatMap(
        (c) => c.selector_details?.map((sel) => sel.selector_name) || []
      )
    )
  );

  /** Handle view click - Pass application_id and vacancyId in URL */
  const handleViewClick = (candidate: Candidate) => {
    navigate(
      `/candidates/candidatesDetails/${vacancyId}/${candidate.application_id}`,
      {
        state: {
          job_profile_title: jobProfileTitle,
          candidate_name: candidate.candidate_name,
        },
      }
    );
  };

  return (
    <div>
      {/* Notification Banner */}
      {showNotification && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className={`${
              notificationType === "success"
                ? "bg-green-100 border-green-500"
                : "bg-red-100 border-red-500"
            } border-l-4 px-6 py-4 shadow-lg flex items-center space-x-3 w-full`}
            style={{ animation: "slideInOut 3s forwards" }}
          >
            <div className="flex-shrink-0">
              <div
                className={`w-6 h-6 ${
                  notificationType === "success" ? "bg-green-500" : "bg-red-500"
                } rounded-full flex items-center justify-center`}
              >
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
            <span className="text-gray-900 font-medium">
              {notificationMessage}
            </span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      {/* Loading & Error Messages */}
      {(loading || error) && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          {loading && <p className="text-blue-700">Loading candidates...</p>}
          {error && <p className="text-red-700">Error: {error}</p>}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="p-4 flex flex-wrap gap-4 items-center border-b bg-white">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={selectedSelector}
          onChange={(e) => setSelectedSelector(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option>All Selectors</option>
          {uniqueSelectors.map((selector, idx) => (
            <option key={idx} value={selector}>
              {selector}
            </option>
          ))}
        </select>

{isHR && (
        <button
          onClick={handleAssignCVs}
          disabled={assigningCVs || !jobProfileId}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white 
                     rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 
                     disabled:cursor-not-allowed ml-auto"
        >
          <FileCheck className="w-4 h-4" />
          {assigningCVs ? "Assigning..." : "Assign CVs"}
        </button>
        )}

        <button
          onClick={resetFilters}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                     rounded-lg hover:bg-gray-50 text-gray-500 transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      {/* Candidates Table */}
      <div className="overflow-x-auto">
        {paginatedCandidates.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Candidate Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Contact Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  AI Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Selector
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedCandidates.map((candidate) => (
                <tr key={candidate.application_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {candidate.candidate_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <div>{candidate.candidate_email}</div>
                    <div>{candidate.candidate_phone_number}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {candidate.AI_score}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {candidate.selector_details?.length > 0
                      ? candidate.selector_details
                          .map((sel) => sel.selector_name)
                          .join(", ")
                      : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleViewClick(candidate)}
                      className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex justify-center py-10 text-gray-500">
            {loading ? "Loading candidates..." : "No pending candidates found."}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 flex items-center justify-between border-t bg-gray-50">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex gap-2">
            {getPageNumbers().map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`min-w-[36px] px-3 py-1 text-sm rounded transition-colors ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() =>
              setCurrentPage(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage === totalPages}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PendingComponent;