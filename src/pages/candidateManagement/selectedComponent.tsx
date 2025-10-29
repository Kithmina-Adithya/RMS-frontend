import { useState, useEffect } from "react";
import {
  Search,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ScheduleModal from "./scheduleModal";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface Candidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
}

type SelectedComponentProps = {
  vacancyId: string | undefined;
  jobProfileTitle: string;
  onDataStatusChange?: (hasData: boolean) => void;
};

const SelectedComponent: React.FC<SelectedComponentProps> = ({
  vacancyId,
  jobProfileTitle,
  onDataStatusChange
}) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [, setSelectedSelector] = useState("Selectors");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const itemsPerPage = 10;

  const fetchSelectedCandidates = async () => {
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

      if (response.data?.success && response.data?.data?.Selected) {
        const hasData = response.data.data.Selected.length > 0;
        setCandidates(response.data.data.Selected);
        console.log("Candidates loaded:", response.data.data.Selected);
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
      fetchSelectedCandidates();
    }
  }, [vacancyId, currentUser?.id]);

  const handleReset = () => {
    setSearchTerm("");
    setSelectedSelector("Selectors");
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

  const handleScheduleClick = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setIsModalOpen(true);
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

      {/* Schedule Modal */}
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

      {/* Search and Filter Bar */}
      <div className="p-4 flex flex-wrap gap-4 items-center border-b bg-white">
        <div className="flex-1 min-w-[200px] relative">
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
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-sm">Reset</span>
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
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleScheduleClick(candidate)}
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Schedule
                      </button>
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
              : "No selected candidates found."}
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

export default SelectedComponent;
