import React, { useEffect, useState } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  LogIn,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface InterviewProcess {
  interview_process_id: number;
  interview_process_name: string;
}

interface InterviewDetail {
  interview_id: number;
  interview_status: string;
  interview_process_name: string;
  interview_date: string;
  meeting_link: string | null;
}

interface Candidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
  interview_process_details?: InterviewProcess[];
  AI_score?: number;
  interview_details?: InterviewDetail[];
}

type InterviewsComponentProps = {
  vacancyId: string | undefined;
  jobProfileTitle: string;
};

const InterviewsComponent: React.FC<InterviewsComponentProps> = ({
  vacancyId,
  jobProfileTitle,
}) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const itemsPerPage = 10;

  const fetchInterviewCandidates = async () => {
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

      if (response.data?.success && response.data?.data?.Interview_processing) {
        setCandidates(response.data.data.Interview_processing);
        console.log(
          "Candidates loaded:",
          response.data.data.Interview_processing
        );
      } else {
        console.warn("Unexpected response structure:", response.data);
        setCandidates([]);
        setError("No candidates found or invalid response");
      }
    } catch (error: any) {
      console.error("Error fetching candidates:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch candidates";
      console.error("Backend response:", error?.response?.data);
      setError(errorMsg);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vacancyId && currentUser?.id) {
      fetchInterviewCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  const resetFilters = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch = candidate.candidate_name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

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

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Scheduled: "bg-green-100 text-green-700",
      Rescheduled: "bg-green-100 text-green-700",
      Pending: "bg-yellow-100 text-yellow-700",
      "Not Attend": "bg-red-100 text-red-600",
      Cancel: "bg-red-100 text-red-600",
      Done: "bg-green-100 text-green-700",
      Interview_processing: "bg-blue-100 text-blue-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const getInterviewProcessNames = (processes?: InterviewDetail[]): string => {
    if (!processes || processes.length === 0) return "N/A";
    return processes.map((p) => p.interview_process_name).join(", ");
  };

  const getInterviewStatus = (details?: InterviewDetail[]): string => {
    if (!details || details.length === 0) return "N/A";
    return details[0].interview_status;
  };

  const handleFeedback = (candidate: Candidate) => {
    navigate(`/candidates/candidatesDetails/${vacancyId}/feedback`, {
      state: {
        candidate: {
          name: candidate.candidate_name,
          email: candidate.candidate_email,
          processName: getInterviewProcessNames(candidate.interview_details),
          application_id: candidate.application_id,
          vacancy_id: vacancyId,
        },
      },
    });
  };

  return (
    <div>
      {/* Debug Info */}
      {(loading || error) && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          {loading && <p className="text-blue-700">Loading candidates...</p>}
          {error && <p className="text-red-700">Error: {error}</p>}
        </div>
      )}

      {/* Search and Filter Bar */}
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

        <button
          onClick={resetFilters}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 
                                     rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      {/* Table */}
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
                  Interview Processes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Interview Status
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
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                      {getInterviewProcessNames(candidate.interview_details)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        getInterviewStatus(candidate.interview_details)
                      )}`}
                    >
                      {getInterviewStatus(candidate.interview_details)}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/candidates/viewCandidate/${vacancyId}/${candidate.application_id}`,
                            {
                              state: {
                                job_profile_title: jobProfileTitle,
                                candidate_name: candidate.candidate_name,
                              },
                            }
                          )
                        }
                        className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm font-medium">View</span>
                      </button>
                      {(getInterviewStatus(candidate.interview_details) ===
                        "Scheduled" ||
                        getInterviewStatus(candidate.interview_details) ===
                          "Rescheduled") &&
                        candidate.interview_details?.[0]?.meeting_link && (
                          <a
                            href={candidate.interview_details[0].meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"
                          >
                            <LogIn className="w-4 h-4" />
                            <span className="text-sm font-medium">Join</span>
                          </a>
                        )}
                      {getInterviewStatus(candidate.interview_details) ===
                        "Done" && (
                        <button
                          onClick={() => handleFeedback(candidate)}
                          className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span className="text-sm font-medium">Feedback</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex justify-center py-10 text-gray-500">
            {loading
              ? "Loading candidates..."
              : "No interview processing candidates found."}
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

export default InterviewsComponent;
