import React, { useState, useEffect } from "react";
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle,
} from "lucide-react";
import api from "../../services/api";
import { authService } from "../../services/auth";
import RecruitModal from "./recruitModal";
import { useNavigate } from "react-router-dom";

interface Candidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
}

type ApprovedComponentProps = {
  vacancyId: string | undefined;
  jobProfileTitle: string;
  onDataStatusChange?: (hasData: boolean) => void;
};

const ApprovedComponent: React.FC<ApprovedComponentProps> = ({
  vacancyId,
  jobProfileTitle,
  onDataStatusChange,
}) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isRecruitModalOpen, setIsRecruitModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefreshAfterRecruit = () => {
    fetchApprovedCandidates();
  };

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const itemsPerPage = 10;

  const isHR = currentUser?.role_id === 2;

  const fetchApprovedCandidates = async () => {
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

      if (response.data?.success && response.data?.data?.Approved) {
        const hasData = response.data.data.Approved.length > 0;
        setCandidates(response.data.data.Approved);
        console.log("Candidates loaded:", response.data.data.Approved);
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
      console.error("Backend response:", error?.response?.data);
      setError(errorMsg);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vacancyId && currentUser?.id) {
      fetchApprovedCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  const resetFilters = () => {
    setSearchTerm("");

    setCurrentPage(1);
  };

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.candidate_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      candidate.candidate_email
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

  const handleRecruitClick = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setIsRecruitModalOpen(true);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Debug Info */}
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
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedCandidates.map((candidate) => (
                <tr
                  key={candidate.application_id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {candidate.candidate_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600">
                      {candidate.candidate_email}
                    </div>
                    <div className="text-sm text-gray-600">
                      {candidate.candidate_phone_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center gap-3">
                      {isHR && (
                      <button
                        onClick={() => handleRecruitClick(candidate)}
                        className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        <CheckCircle className="w-4 h-4 inline-block mr-2 mb-1" />
                        Recruit
                      </button>
                      )}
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
              : "No approved candidates found."}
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

      {selectedCandidate !== null&& (
        <RecruitModal
          isOpen={isRecruitModalOpen}
          onClose={() => setIsRecruitModalOpen(false)}
          candidateName={selectedCandidate.candidate_name}
          candidateEmail={selectedCandidate.candidate_email}
          applicationId={selectedCandidate.application_id}
          onRecruitSuccess={handleRefreshAfterRecruit} // ✅ include this here
        />
      )}
    </div>
  );
};

export default ApprovedComponent;
