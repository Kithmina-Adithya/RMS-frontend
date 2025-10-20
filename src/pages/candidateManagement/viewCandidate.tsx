import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Mail,
  Phone,
  Briefcase,
  Eye,
  ChevronDown,
  ChevronUp,
  Timer,
} from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import ScheduleModal from "./scheduleModal";
import InterviewProcessCards from "./interviewProcessCards";
import ApprovalModal from "./approvalModal";

interface InterviewProcess {
  interview_process_name: string;
  [key: string]: any;
}

interface CandidateDetailsResponse {
  application_id: number;
  job_profile_id: number;
  job_profile_title: string;
  vacancy_id: number;
  candidate_id: number;
  name: string;
  email: string;
  phone_number: string;
  skills_score: number | null;
  values_score: number | null;
  knowledge_score: number | null;
  experience_score: number | null;
  certifications_score: number | null;
  AI_report_link: string | null;
  CV_PDF_link: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  job_profile_details: {
    job_profile_id: number;
    skills: string;
    values: string;
    knowledge: string;
    experience: string;
    certifications: string;
  };
  interview_process_details?: InterviewProcess[];
}

interface PipelineStep {
  name: string;
  status: string;
  person: string | null;
  assignedTo?: string | null;
}

export default function CandidateView() {
  const { vacancyId, applicationId } = useParams<{
    vacancyId: string;
    applicationId: string;
  }>();

  const [candidateData, setCandidateData] =
    useState<CandidateDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  const currentUser = authService.getCurrentUser();

  // Pipeline steps configuration
  const getPipelineSteps = (): PipelineStep[] => {
    if (!candidateData) return [];

    const status = candidateData.status;

    // If rejected or dropped, show rejection pipeline
    if (status === "Rejected" || status === "Dropped") {
      return [
        {
          name: "Shortlisted",
          status: "rejected",
          person: null,
          assignedTo: null,
        },
        {
          name: "Interview Processing",
          status: "rejected",
          person: null,
          assignedTo: null,
        },
        {
          name: "Interview_done",
          status: "rejected",
          person: null,
          assignedTo: null,
        },
        {
          name: "Approved",
          status: "rejected",
          person: null,
          assignedTo: null,
        },
        {
          name: "Rejected",
          status: "done",
          person: null,
          assignedTo: null,
        },
      ];
    }

    // If recruited, show recruitment pipeline (final step)
    if (status === "Recruited") {
      return [
        {
          name: "Shortlisted",
          status: "done",
          person: null,
          assignedTo: currentUser?.name || null,
        },
        {
          name: "Interview Processing",
          status: "done",
          person: null,
          assignedTo: null,
        },
        {
          name: "Interview_done",
          status: "done",
          person: null,
          assignedTo: null,
        },
        {
          name: "Approved",
          status: "done",
          person: null,
          assignedTo: null,
        },
        {
          name: "Recruited",
          status: "done",
          person: null,
          assignedTo: null,
        },
      ];
    }

    // Normal pipeline progression (pending states)
    return [
      {
        name: "Shortlisted",
        status: [
          "Selected",
          "Interview_processing",
          "Interview_done",
          "Approved",
        ].includes(status)
          ? "done"
          : "pending",
        person: null,
        assignedTo: [
          "Selected",
          "Interview_processing",
          "Interview_done",
          "Approved",
        ].includes(status)
          ? currentUser?.name || null
          : null,
      },
      {
        name: "Interview Processing",
        status: [
          "Interview_done",
          "Approved",
          "Interview_processing",
        ].includes(status)
          ? "done"
          : "pending",
        person: null,
        assignedTo: null,
      },
      {
        name: "Interview Done",
        status: ["Approved", "Interview_done"].includes(status)
          ? "done"
          : "pending",
          
        person: null,
        assignedTo: null,
      },
      {
        name: "Approved",
        status: ["Approved"].includes(status) ? "done" : "pending",
        person: null,
        assignedTo: null,
      },
      {
        name: "Recruited",
        status: "pending",
        person: null,
        assignedTo: null,
      },
    ];
  };

  const getInterviewProcessNames = (processes?: InterviewProcess[]): string => {
    if (!processes || processes.length === 0) return "N/A";
    return processes.map((p) => p.interview_process_name).join(", ");
  };

  // Helper function to get next pending step
  const getNextPendingStep = (steps: PipelineStep[]): PipelineStep | null => {
    return steps.find((step) => step.status === "pending") || null;
  };

  const getStepColor = (status: string): string => {
    if (status === "done") return "bg-green-500";
    if (status === "pending") return "bg-yellow-400";
    if (status === "rejected") return "bg-red-500";
    return "bg-gray-300";
  };

  const getStatusBadgeColor = (status: string): string => {
    if (status === "done") return "bg-green-100 text-green-800";
    if (status === "pending") return "bg-yellow-100 text-yellow-800";
    if (status === "rejected") return "bg-red-100 text-red-800";
    return "bg-gray-100 text-gray-800";
  };

  const scrollToDetails = () => {
    setShowDetails(true);
    setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Fetch candidate details using the API
  useEffect(() => {
    if (!applicationId || !vacancyId) {
      setError(
        `Missing parameters - vacancyId: ${vacancyId}, applicationId: ${applicationId}`
      );
      setLoading(false);
      return;
    }

    const fetchCandidateDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("Fetching candidate details with params:", {
          vacancy_id: vacancyId,
          userId: currentUser?.id,
        });

        const response = await api.get(`/candidates/details/${applicationId}`, {
          params: {
            vacancy_id: vacancyId,
            userId: currentUser?.id,
          },
        });

        console.log("API Response:", response.data);

        if (response.data?.success && response.data?.data) {
          setCandidateData(response.data.data);
          console.log("Candidate details loaded:", response.data.data);
        } else {
          setError("Failed to load candidate details");
        }
      } catch (error: any) {
        console.error("Error fetching candidate details:", error);
        const errorMsg =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch candidate details";
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateDetails();
  }, [applicationId, vacancyId, currentUser?.id]);

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading candidate details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!candidateData) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">No candidate data available</p>
      </div>
    );
  }

  const pipelineSteps = getPipelineSteps();
  const nextPendingStep = getNextPendingStep(pipelineSteps);

  const scores = {
    knowledge: candidateData.knowledge_score || 0,
    skills: candidateData.skills_score || 0,
    values: candidateData.values_score || 0,
    experience: candidateData.experience_score || 0,
    certifications: candidateData.certifications_score || 0,
  };

  const jobDetails = candidateData.job_profile_details;

  const getStatusDescription = (step: PipelineStep): string => {
    if (step.status === "rejected") {
      return "Rejected/Dropped";
    }

    if (step.name === "Shortlisted") {
      if (step.status === "done") {
        return `Shortlisted by ${step.assignedTo || "System"}`;
      }
      return `Pending - Assigned to ${step.person || "Unassigned"}`;
    }

    if (step.name === "Interview Processing") {
      if (step.status === "done") {
        return `Interview Processing: ${getInterviewProcessNames(
          candidateData.interview_process_details
        )}`;
      }
      return `Pending - Assigned to ${step.person || "Unassigned"}`;
    }

    return step.status === "done" ? "Completed" : "Pending";
  };

  const getStatusBadgeText = (step: PipelineStep): string => {
    
    if (step.status === "rejected") return "Rejected";
    if (step.name === "Interview Processing" && step.status === "done")
      return "Started";
    if (step.name === "Interview Processing" &&  step.status === "done") 
      return "Done";
    if (step.status === "done") return "Done";
    return "Pending";
    
  };

  const renderStatusCards = () => {
  return pipelineSteps.map((step) => {
    // Skip Interview Processing when it's pending
    if (step.name === "Interview Done" && step.status === "Pending") {
      return ;
    }

    const shouldShow =
      step.status === "done" ||
      step.status === "rejected" ||
      step === nextPendingStep;

    if (!shouldShow) return null;

    return (
      <div
        key={step.name}
        className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800 mb-2 text-lg">
              {step.name}
            </h3>
            <p className="text-sm text-gray-600">
              {getStatusDescription(step)}
            </p>
          </div>

          <span
            className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(
              step.status
            )}`}
          >
            {getStatusBadgeText(step)}
          </span>
        </div>
      </div>
    );
  });
};

  const renderPipelineIndicator = (status: string) => {
    if (status === "done") {
      return (
        <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-green-500 flex items-center justify-center shadow-md">
          <span className="text-white font-bold text-xl sm:text-2xl">✓</span>
        </div>
      );
    }
    if (status === "rejected") {
      return (
        <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-red-500 flex items-center justify-center shadow-md">
          <span className="text-white font-bold text-xl sm:text-2xl">✕</span>
        </div>
      );
    }
    if (status === "pending") {
      return (
        <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-yellow-400 flex items-center justify-center shadow-md">
          <Timer className="text-white" size={20} />
        </div>
      );
    }
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-gray-300 flex items-center justify-center shadow-md">
        <span className="text-white font-bold text-xl sm:text-2xl">-</span>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                candidateName={candidateData.name}
                candidateEmail={candidateData.email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
              />
            )}

            {/* Approval Modal */}
            {candidateData && (
              <ApprovalModal
                isOpen={isApprovalModalOpen}
                onClose={() => setIsApprovalModalOpen(false)}
                candidateName={candidateData.name}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onApprovalChange={() => {
                  window.location.reload();
                }}
              />
            )}

            {/* Candidate Header Card */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 sm:p-6 shadow-sm mb-6">
              <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-6 flex-wrap w-full sm:w-auto">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800 w-full sm:w-auto">
                    {candidateData.name}
                  </h2>
                  <div className="hidden sm:flex items-center gap-2 text-gray-700">
                    <Mail size={16} />
                    <span className="text-sm">{candidateData.email}</span>
                  </div>
                  <div className="hidden lg:flex items-center gap-2 text-gray-700">
                    <Phone size={16} />
                    <span className="text-sm">
                      {candidateData.phone_number}
                    </span>
                  </div>
                  <div className="hidden lg:flex items-center gap-2 text-gray-700">
                    <Briefcase size={16} />
                    <span className="text-sm">
                      {candidateData.job_profile_title}
                    </span>
                  </div>
                </div>
                {nextPendingStep?.name === "Interview Processing" && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    Schedule
                  </button>
                )}
                {nextPendingStep?.name === "Approved" && (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => setIsApprovalModalOpen(true)}
                      className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setIsApprovalModalOpen(true)}
                      className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Centered Chevron Down Button */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <button
                onClick={scrollToDetails}
                className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronDown size={20} className="animate-bounce sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Pipeline Steps - Responsive */}
            <div className="flex items-center justify-center gap-1 sm:gap-2 md:gap-3 lg:gap-4 mb-8 sm:mb-12 p-4 sm:p-8 bg-white rounded-lg shadow-sm overflow-x-auto">
              {pipelineSteps.map((step, index) => (
                <div
                  key={step.name}
                  className="flex items-center flex-shrink-0"
                >
                  <div className="flex flex-col items-center">
                    {renderPipelineIndicator(step.status)}
                    <p className="text-xs sm:text-sm font-medium text-gray-700 mt-2 sm:mt-3 text-center max-w-[1200px] sm:max-w-[150px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-4 h-0.5 sm:w-6 md:w-8 lg:w-12 h-1 bg-gray-300 mx-1 sm:mx-2 flex-shrink-0"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-3 sm:space-y-4">{renderStatusCards()}</div>

            {(nextPendingStep?.name === "Interview Processing" ||
              nextPendingStep?.name === "Interview Done") && (
              <InterviewProcessCards
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onSchedule={(processId, processName) => {
                  console.log(`Scheduling ${processName}`);
                  setIsModalOpen(true);
                }}
              />
            )}
          </div>
        </div>
      ) : (
        /* Second View - Candidate Details */
        <div ref={detailsRef} className="min-h-screen p-3 sm:p-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                candidateName={candidateData.name}
                candidateEmail={candidateData.email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
              />
            )}

            {/* Approval Modal */}
            {candidateData && (
              <ApprovalModal
                isOpen={isApprovalModalOpen}
                onClose={() => setIsApprovalModalOpen(false)}
                candidateName={candidateData.name}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onApprovalChange={() => {
                  window.location.reload();
                }}
              />
            )}

            {/* Header Card with Actions */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 border border-gray-100 rounded-lg p-4 sm:p-6 mb-6 shadow-sm">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
                <div className="flex-1 min-w-max">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3">
                    {candidateData.name}
                  </h2>
                  <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                      <Mail size={14} className="sm:w-4 sm:h-4" />
                      <span>{candidateData.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                      <Phone size={14} className="sm:w-4 sm:h-4" />
                      <span>{candidateData.phone_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                      <Briefcase size={14} className="sm:w-4 sm:h-4" />
                      <span>{candidateData.job_profile_title}</span>
                    </div>
                    {nextPendingStep?.name === "Interview Processing" && (
                      <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                      >
                        Schedule
                      </button>
                    )}
                    {nextPendingStep?.name === "Approved" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsApprovalModalOpen(true)}
                          className="px-3 sm:px-4 py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setIsApprovalModalOpen(true)}
                          className="px-3 sm:px-4 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Status and Score Info */}
              <div className="flex items-center gap-8 flex-wrap pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-700">Status:</span>
                  <span className="px-3 sm:px-4 py-2 rounded-full bg-blue-100 text-blue-800 font-medium text-xs sm:text-sm">
                    {candidateData.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8">
              {/* Left Column - Scores */}
              <div className="space-y-4 sm:space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 sm:p-5 shadow-sm space-y-4">
                  <h3 className="font-semibold text-gray-800 mb-3 sm:mb-4 text-base sm:text-lg">
                    Candidate Scores
                  </h3>
                  {[
                    { key: "knowledge", label: "Knowledge" },
                    { key: "skills", label: "Skills" },
                    { key: "values", label: "Values" },
                    { key: "experience", label: "Experience" },
                    { key: "certifications", label: "Certifications" },
                  ].map((item) => (
                    <div key={item.key} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-700 text-sm">
                          {item.label}
                        </span>
                        <span className="text-cyan-600 font-semibold text-sm">
                          {scores[item.key as keyof typeof scores]}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${
                              scores[item.key as keyof typeof scores]
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>

                {candidateData.AI_report_link && (
                  <a
                    href={candidateData.AI_report_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-3 hover:bg-blue-100 rounded transition-colors w-full justify-center text-sm"
                  >
                    <Eye size={16} />
                    View AI Score Details
                  </a>
                )}
              </div>

              {/* Right Column - CV */}
              <div className="flex items-center justify-center">
                {candidateData.CV_PDF_link ? (
                  <a
                    href={candidateData.CV_PDF_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-gray-200 w-full h-64 sm:h-96 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <span className="text-gray-700 font-medium text-center p-4 text-sm">
                      View CV (PDF)
                    </span>
                  </a>
                ) : (
                  <div className="border border-gray-200 w-full h-64 sm:h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden">
                    <span className="text-gray-600 text-xs sm:text-sm">
                      No CV Available
                    </span>
                  </div>
                )}
              </div>
            </div>
             {/* Job Description Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 p-2 sm:p-4 border-b border-gray-200">
                Job Description - {candidateData.job_profile_title}
              </h2>

              <div className="p-2 sm:p-4 space-y-2 sm:space-y-4">
                {[
                  { title: "Knowledge", content: jobDetails.knowledge },
                  { title: "Skills", content: jobDetails.skills },
                  { title: "Values", content: jobDetails.values },
                  { title: "Experience", content: jobDetails.experience },
                  {
                    title: "Certifications",
                    content: jobDetails.certifications,
                  },
                ]
                  .filter((item) => item.content)
                  .map((section) => (
                    <div key={section.title}>
                      <h3 className="font-bold text-gray-800 mb-2 sm:mb-3 text-base sm:text-lg">
                        {section.title}
                      </h3>
                      <div className="bg-gray-50 rounded-lg border border-blue-200 p-1 sm:p-3">
                        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                          {section.content}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Centered Chevron Up Button */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <button
                onClick={() => setShowDetails(false)}
                className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronUp size={20} className="animate-bounce sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Pipeline Steps - Responsive */}
            <div className="flex items-center justify-center gap-1 sm:gap-2 md:gap-3 lg:gap-4 mb-8 sm:mb-12 p-4 sm:p-8 bg-white rounded-lg shadow-sm overflow-x-auto">
              {pipelineSteps.map((step, index) => (
                <div
                  key={step.name}
                  className="flex items-center flex-shrink-0"
                >
                  <div className="flex flex-col items-center">
                    {renderPipelineIndicator(step.status)}
                    <p className="text-xs sm:text-sm font-medium text-gray-700 mt-2 sm:mt-3 text-center max-w-[70px] sm:max-w-[100px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-4 sm:w-6 md:w-8 lg:w-12 h-0.5 sm:h-1 bg-gray-300 mx-1 sm:mx-2 flex-shrink-0"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">{renderStatusCards()}</div>

            {nextPendingStep?.name === "Interview Processing" && (
              <InterviewProcessCards
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onSchedule={(processId, processName) => {
                  console.log(`Scheduling ${processName}`);
                  setIsModalOpen(true);
                }}
              />
            )}

           
          </div>
        </div>
      )}
    </div>
  );
}