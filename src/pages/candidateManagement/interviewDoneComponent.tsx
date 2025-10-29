import React, { useEffect, useState } from "react";
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface InterviewDoneCandidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string | null;
  application_status: string;
  HR_Approval_status?: string;
  DPT_head_Approval_status?: string;
}

interface InterviewDoneComponentProps {
  vacancyId: string | undefined;
  jobProfileTitle: string;
  onDataStatusChange?: (hasData: boolean) => void;
}

const InterviewDoneComponent: React.FC<InterviewDoneComponentProps> = ({
  vacancyId,
  jobProfileTitle,
  onDataStatusChange
}) => {
  const [candidates, setCandidates] = useState<InterviewDoneCandidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const itemsPerPage = 10;

  // Fetch Interview Done Candidates
  const fetchInterviewDoneCandidates = async () => {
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

      console.log("📥 Fetching Interview_Done candidates with params:", {
        vacancy_id: vacancyId,
        userId: currentUser.id,
      });

      const response = await api.post("/candidates/all", {
        vacancy_id: vacancyId,
        userId: currentUser.id,
      });

      console.log(" Full API Response:", response.data);

      //  Ensure correct key access ("Interview_Done")
      if (response.data?.success && response.data?.data) {
        const interviewDoneCandidates =
          response.data.data.Interview_Done || response.data.data["Interview_Done"] || [];

        console.log("Interview_Done candidates found:", interviewDoneCandidates);

        setCandidates(interviewDoneCandidates);

        if (response.data?.success && response.data?.data?.Interview_Done) {
          const hasData = response.data.data.Interview_Done.length > 0;
          setCandidates(response.data.data.Interview_Done);
          onDataStatusChange?.(hasData);
        } else {
          setCandidates([]);
          setError("No candidates found or invalid response");
          onDataStatusChange?.(false);
        }
      }
    } catch (err: any) {
      console.error("Error fetching Interview_Done candidates:", err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to fetch interview done candidates";
      setError(errorMsg);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vacancyId && currentUser?.id) {
      fetchInterviewDoneCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  const handleReset = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.candidate_email.toLowerCase().includes(searchTerm.toLowerCase());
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
    for (let i = 1; i <= maxPages; i++) pages.push(i);
    return pages;
  };

  const getApprovalColor = (status: string | undefined): string => {
    if (!status) return "bg-yellow-100 text-yellow-700";
    const colors: Record<string, string> = {
      approved: "bg-green-100 text-green-700",
      pending: "bg-yellow-100 text-yellow-700",
      not_approved: "bg-red-100 text-red-600",
    };
    return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-700";
  };

  const getStatusText = (status: string | undefined): string => {
    if (!status) return "Pending";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  return (
    <div className="bg-white">
      {(loading || error) && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          {loading && <p className="text-blue-700">Loading candidates...</p>}
          {error && <p className="text-red-700">Error: {error}</p>}
        </div>
      )}

      {/* Search Bar */}
            <div className="p-4 flex flex-wrap gap-4 items-center border-b bg-white">
              <div className="relative max-w-xs">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name or email"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
      
              <button
                onClick={handleReset}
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Candidate Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dept Head Approval
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  HR Approval
                </th>
                
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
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
                    <div>{candidate.candidate_phone_number || "N/A"}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getApprovalColor(
                        candidate.DPT_head_Approval_status
                      )}`}
                    >
                      {getStatusText(candidate.DPT_head_Approval_status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getApprovalColor(
                        candidate.HR_Approval_status
                      )}`}
                    >
                      {getStatusText(candidate.HR_Approval_status)}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() =>
                        navigate(
                          `/candidates/candidatesDetails/${vacancyId}/${candidate.application_id}`,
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex justify-center py-10 text-gray-500">
            {loading
              ? "Loading candidates..."
              : "No interview done candidates found."}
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

export default InterviewDoneComponent;
