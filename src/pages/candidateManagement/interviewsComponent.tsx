import React, { useEffect, useState } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  LogIn,
  Calendar,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";
import ScheduleModal from "./scheduleModal";

interface InterviewProcess {
  interview_process_id: number;
  interview_process_name: string;
}

interface InterviewerDetails {
  interviewer_id: number;
  interviewer_name: string;
  interviewer_email: string;
  interview_user_comments?: string | null;
  feedback_status?: string;
}

interface InterviewDetail {
  interview_id: number;
  interview_status: string;
  interview_process_name: string;
  interview_date: string;
  meeting_link: string | null;
  interviewer_details?: InterviewerDetails[];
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
  onDataStatusChange?: (hasData: boolean) => void;
};

const InterviewsComponent: React.FC<InterviewsComponentProps> = ({
  vacancyId,
  jobProfileTitle,
  onDataStatusChange,
}) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<
    (Candidate & { interview: InterviewDetail }) | null
  >(null);

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const itemsPerPage = 10;

  const isHR = currentUser?.role_id === 2;

  const fetchInterviewCandidates = async () => {
    if (!vacancyId) {
      setError("Vacancy ID is required");
      return;
    }

    if (!currentUser || !currentUser.id) {
      setError("User not authenticated");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/candidates/all", {
        vacancy_id: vacancyId,
        userId: currentUser.id,
      });

      if (response.data?.success && response.data?.data?.Interview_processing) {
        const hasData = response.data.data.Interview_processing.length > 0;
        setCandidates(response.data.data.Interview_processing);
        onDataStatusChange?.(hasData);
      } else {
        setCandidates([]);
        setError("No candidates found or invalid response");
        onDataStatusChange?.(false);
      }
    } catch (error: any) {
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
      fetchInterviewCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  const resetFilters = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const getExpandedRows = () => {
    const expanded: Array<Candidate & { interview: InterviewDetail }> = [];
    candidates.forEach((candidate) => {
      if (
        candidate.interview_details &&
        candidate.interview_details.length > 0
      ) {
        candidate.interview_details.forEach((interview) => {
          expanded.push({
            ...candidate,
            interview,
          });
        });
      }
    });
    return expanded;
  };

  const expandedRows = getExpandedRows();

  const filteredRows = expandedRows.filter((row) =>
    row.candidate_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredRows.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedRows = filteredRows.slice(startIdx, startIdx + itemsPerPage);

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
      Not_attended: "bg-red-100 text-red-600",
      Cancel: "bg-red-100 text-red-600",
      Done: "bg-purple-100 text-purple-700",
    };
    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const handleFeedback = (row: Candidate & { interview: InterviewDetail }) => {
    navigate(
      `/candidates/candidatesDetails/${vacancyId}/${row.application_id}/feedback`,
      {
        state: {
          interviewData: {
            interview_id: row.interview.interview_id,
            application_id: row.application_id,
            user_id: currentUser?.id,
            candidateName: row.candidate_name,
            candidateEmail: row.candidate_email,
            processName: row.interview.interview_process_name,
          },
        },
      }
    );
  };

  const handleScheduleClick = (
    row: Candidate & { interview: InterviewDetail }
  ) => {
    setSelectedCandidate(row);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white">
      {(loading || error) && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          {loading && <p className="text-blue-700">Loading candidates...</p>}
          {error && <p className="text-red-700">Error: {error}</p>}
        </div>
      )}

      {selectedCandidate && (
        <ScheduleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          candidateName={selectedCandidate.candidate_name}
          candidateEmail={selectedCandidate.candidate_email}
          applicationId={selectedCandidate.application_id}
          vacancyId={vacancyId}
        />
      )}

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
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 transition-colors ml-auto"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      <div className="overflow-x-auto">
        {paginatedRows.length > 0 ? (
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
                  Interview Process
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedRows.map((row, idx) => (
                <tr
                  key={`${row.application_id}-${idx}`}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {row.candidate_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">
                      {row.candidate_email}
                    </div>
                    <div className="text-sm text-gray-600">
                      {row.candidate_phone_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span className="inline-block bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                      {row.interview.interview_process_name}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        row.interview.interview_status
                      )}`}
                    >
                      {row.interview.interview_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          navigate(
                            `/candidates/candidatesDetails/${vacancyId}/${row.application_id}`,
                            {
                              state: {
                                job_profile_title: jobProfileTitle,
                                candidate_name: row.candidate_name,
                              },
                            }
                          )
                        }
                        className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="text-sm font-medium">View</span>
                      </button>

                      {(() => {
                        const isInterviewerForThisRow =
                          row.interview.interviewer_details?.some(
                            (interviewer) =>
                              interviewer.interviewer_id === currentUser?.id
                          );

                        const canJoin = isHR || isInterviewerForThisRow;

                        if (
                          canJoin &&
                          (row.interview.interview_status === "Scheduled" ||
                            row.interview.interview_status === "Rescheduled") &&
                          row.interview.meeting_link
                        ) {
                          return (
                            <a
                              href={row.interview.meeting_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-3 py-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                            >
                              <LogIn className="w-4 h-4" />
                              <span className="text-sm font-medium">Join</span>
                            </a>
                          );
                        }
                        return null;
                      })()}

                      {isHR && (
                        <>
                          {row.interview.interview_status === "Pending" && (
                            <button
                              onClick={() => handleScheduleClick(row)}
                              className="px-3 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
                            >
                              <Calendar className="w-4 h-4 inline-block mr-2 mb-1" />
                              Schedule
                            </button>
                          )}
                        </>
                      )}

                      {(row.interview.interview_status === "Canceled" ||
                        row.interview.interview_status === "Not_attended") && (
                        <button
                          onClick={() => handleScheduleClick(row)}
                          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Reschedule
                        </button>
                      )}

                      {row.interview.interview_status === "Done" &&
                        (() => {
                          console.log("=== FEEDBACK BUTTON DEBUG ===");
                          console.log(
                            "Interview Status:",
                            row.interview.interview_status
                          );
                          console.log("Candidate:", row.candidate_name);
                          console.log(
                            "Current User ID:",
                            currentUser?.id,
                            "Type:",
                            typeof currentUser?.id
                          );
                          console.log(
                            "Interviewer Details:",
                            row.interview.interviewer_details
                          );

                          // Check if interviewer_details exists
                          if (
                            !row.interview.interviewer_details ||
                            row.interview.interviewer_details.length === 0
                          ) {
                            console.log("❌ No interviewer_details found");
                            return null;
                          }

                          // Convert currentUser.id to number for comparison
                          const currentUserId = Number(currentUser?.id);

                          // Find ALL interviews for the current user (there might be multiple)
                          const currentUserInterviews =
                            row.interview.interviewer_details.filter(
                              (interviewer) => {
                                const match =
                                  Number(interviewer.interviewer_id) ===
                                  currentUserId;
                                console.log(
                                  `Checking interviewer_id: ${interviewer.interviewer_id} with user_id: ${currentUserId} - Match: ${match}`
                                );
                                return match;
                              }
                            );

                          console.log(
                            "Current User Interviews Found:",
                            currentUserInterviews
                          );

                          // Check if user is an interviewer for this interview
                          if (currentUserInterviews.length === 0) {
                            console.log(
                              "❌ User is not an interviewer for this interview"
                            );
                            return null;
                          }

                          // Check if ANY of the user's interviews has pending feedback
                          const hasPendingFeedback = currentUserInterviews.some(
                            (interviewer) => {
                              const feedbackStatus = interviewer.feedback_status
                                ?.toString()
                                .toLowerCase()
                                .trim();
                              const isPending =
                                !feedbackStatus ||
                                feedbackStatus === "pending" ||
                                feedbackStatus === "";

                              console.log(
                                `Interview - Feedback Status (raw): ${interviewer.feedback_status}, ` +
                                  `Normalized: ${feedbackStatus}, Is Pending: ${isPending}`
                              );

                              return isPending;
                            }
                          );

                          console.log(
                            "Has Pending Feedback:",
                            hasPendingFeedback
                          );
                          console.log("=== END DEBUG ===");

                          // Show feedback button if ANY interview has pending feedback
                          if (hasPendingFeedback) {
                            return (
                              <button
                                onClick={() => handleFeedback(row)}
                                className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                  Feedback
                                </span>
                              </button>
                            );
                          }

                          console.log(
                            "✓ All feedback given - not showing button"
                          );
                          return null;
                        })()}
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
