import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Mail,
  Phone,
  Briefcase,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import ScheduleModal from "./scheduleModal";
import InterviewProcessCards from "./interviewProcessCards";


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
        status: ["Selected", "Interview_processing", "Interview_done", "Approved"].includes(status)
          ? "done"
          : "pending",
        person: null,
        assignedTo: ["Selected", "Interview_processing", "Interview_done", "Approved"].includes(status)
          ? currentUser?.name || null
          : null,
      },
      {
        name: "Interview Processing",
        status: ["Interview_done", "Approved"].includes(status)
          ? "done"
          : status === "Selected" || status === "Interview_processing"
          ? "pending"
          : "pending",
        person: null,
        assignedTo: null,
      },
      {
        name: "Interview_done",
        status: ["Approved"].includes(status)
          ? "done"
          : status === "Interview_done"
          ? "done"
          : "pending",
        person: null,
        assignedTo: null,
      },
      {
        name: "Approved",
        status: ["Approved"].includes(status)
          ? "done"
          : "pending",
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

  // Helper function to get next pending step
  const getNextPendingStep = (steps: PipelineStep[]): PipelineStep | null => {
    return steps.find(step => step.status === "pending") || null;
  };

  const getStepColor = (status: string): string => {
    if (status === "done") return "bg-green-500";
    if (status === "pending") return "bg-yellow-400";
    return "bg-gray-300";
  };

  const getStatusBadgeColor = (status: string): string => {
    if (status === "done") return "bg-green-100 text-green-800";
    if (status === "pending") return "bg-yellow-100 text-yellow-800";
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

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                candidateName={candidateData.name}
                candidateEmail={candidateData.email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId}
              />
            )}
         
            {/* Candidate Header Card */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-6 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-800">
                    {candidateData.name}
                  </h2>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail size={16} />
                    <span className="text-sm">{candidateData.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone size={16} />
                    <span className="text-sm">
                      {candidateData.phone_number}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Briefcase size={16} />
                    <span className="text-sm">
                      {candidateData.job_profile_title}
                    </span>
                  </div>
                </div>
                {nextPendingStep?.name === "Interview Processing" && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    Schedule
                  </button>
                )}
              </div>
            </div>

            {/* Centered Chevron Down Button */}
            <div className="flex justify-center mb-8">
              <button
                onClick={scrollToDetails}
                className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronDown size={24} className="animate-bounce" />
              </button>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8 bg-white rounded-lg shadow-sm overflow-x-auto">
              {pipelineSteps.map((step, index) => (
                <div
                  key={step.name}
                  className="flex items-center flex-shrink-0"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-16 h-16 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center shadow-md`}
                    >
                      <span className="text-white font-bold text-2xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-3 text-center max-w-[100px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-12 h-1 bg-gray-300 mx-2 flex-shrink-0"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4">
              {pipelineSteps.map((step) => {
                const shouldShow = step.status === "done" || step.status === "rejected" || step === nextPendingStep;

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
                          {step.name === "Shortlisted"
                            ? step.status === "done"
                              ? `Shortlisted by ${step.assignedTo || "System"}`
                              : step.status === "rejected"
                              ? "Rejected/Dropped"
                              : `Pending - Assigned to ${step.person || "Unassigned"}`
                            : step.status === "done"
                            ? "Completed"
                            : step.status === "rejected"
                            ? "Rejected/Dropped"
                            : "Pending"}
                        </p>
                      </div>
                      
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(
                            step.status
                          )}`}
                        >
                          {step.status === "done" ? "Completed" : step.status === "rejected" ? "Rejected" : "Pending"}
                        </span>
                      
                      
                    </div>
                  </div>
                );
              })}
            </div>
            {nextPendingStep?.name === "Interview Processing" && (
  <InterviewProcessCards
    applicationId={candidateData.application_id}
    vacancyId={vacancyId}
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
        <div ref={detailsRef} className="min-h-screen p-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                candidateName={candidateData.name}
                candidateEmail={candidateData.email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId}
              />
            )}
            
            {/* Header Card with Actions */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 border border-gray-100 rounded-lg p-6 mb-6 shadow-sm">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
                <div className="flex-1 min-w-max">
                  <h2 className="text-2xl font-bold text-gray-800 mb-3">
                    {candidateData.name}
                  </h2>
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Mail size={16} />
                      <span>{candidateData.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Phone size={16} />
                      <span>{candidateData.phone_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Briefcase size={16} />
                      <span>{candidateData.job_profile_title}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status and Score Info */}
              <div className="flex items-center gap-8 flex-wrap pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-700">Status:</span>
                  <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 font-medium text-sm">
                    {candidateData.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
              {/* Left Column - Scores */}
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-5 shadow-sm space-y-4">
                  <h3 className="font-semibold text-gray-800 mb-4 text-lg">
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
                        <span className="font-medium text-gray-700">
                          {item.label}
                        </span>
                        <span className="text-cyan-600 font-semibold">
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
                    className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-3 hover:bg-blue-100 rounded transition-colors w-full justify-center"
                  >
                    <Eye size={18} />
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
                    className="border border-gray-200 w-full h-96 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <span className="text-gray-700 font-medium text-center p-4">
                      View CV (PDF)
                    </span>
                  </a>
                ) : (
                  <div className="border border-gray-200 w-full h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden">
                    <span className="text-gray-600 text-sm">
                      No CV Available
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Centered Chevron Up Button */}
            <div className="flex justify-center mb-8">
              <button
                onClick={() => setShowDetails(false)}
                className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronUp size={24} className="animate-bounce" />
              </button>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8 bg-white rounded-lg shadow-sm overflow-x-auto">
              {pipelineSteps.map((step, index) => (
                <div
                  key={step.name}
                  className="flex items-center flex-shrink-0"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-16 h-16 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center shadow-md`}
                    >
                      <span className="text-white font-bold text-2xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-3 text-center max-w-[100px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-12 h-1 bg-gray-300 mx-2 flex-shrink-0"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4 mb-8">
              {pipelineSteps.map((step) => {
                const shouldShow = step.status === "done" || step.status === "rejected" || step === nextPendingStep;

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
                          {step.name === "Shortlisted"
                            ? step.status === "done"
                              ? `Shortlisted by ${step.assignedTo || "System"}`
                              : step.status === "rejected"
                              ? "Rejected/Dropped"
                              : `Pending - Assigned to ${step.person || "Unassigned"}`
                            : step.status === "done"
                            ? "Completed"
                            : step.status === "rejected"
                            ? "Rejected/Dropped"
                            : "Pending"}
                        </p>
                      </div>
                      {step.name === "Interview Processing" && step.status === "pending" ? (
                        <button
                          onClick={() => setIsModalOpen(true)}
                          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Schedule
                        </button>
                      ) : (
                        <span
                          className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(
                            step.status
                          )}`}
                        >
                          {step.status === "done" ? "Completed" : step.status === "rejected" ? "Rejected" : "Pending"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Job Description Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 p-6 border-b border-gray-200">
                Job Description - {candidateData.job_profile_title}
              </h2>

              <div className="p-6 space-y-6">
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
                      <h3 className="font-bold text-gray-800 mb-3">
                        {section.title}
                      </h3>
                      <div className="bg-gray-50 rounded-lg border border-blue-200 p-4">
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {section.content}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}