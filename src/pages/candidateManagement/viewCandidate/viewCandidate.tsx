import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Eye, ChevronDown, ChevronUp, Timer } from "lucide-react";
import { authService } from "../../../services/auth";
import api from "../../../services/api";
import ScheduleModal from "../scheduleModal";
import InterviewProcessCards from "./interviewProcessCards";
import ApprovalModal from "../approvalModal";
import RecruitModal from "../recruitModal";
import ApprovalStatusCard from "./approvalStatusCard";
import FeedbackCard from "./feedbackCard";
import CandidateHeaderCard from "./candidateHeaderCard";

interface InterviewProcess {
  interview_process_name: string;
  [key: string]: any;
}

interface InterviewSchedule {
  interview_id: number;
  candidate_id: number;
  application_id: number;
  interview_status: string;
  interview_user: any[] | null;
  interview_date: string | null;
  time_slot: string | null;
  meeting_URL: string | null;
  interview_process_details: any[];
}

interface ApprovalDetails {
  HR_approval_status?: string;
  comments?: string;
}

interface DPTHeadApprovalDetails {
  DPT_head_approval_status?: string;
  comments?: string;
}

interface FeedbackScores {
  basic_qualifications_feedback: number;
  additional_qualifications_feedback: number;
  additional_experience_feedback: number;
  achievements_feedback: number;
  performance_feedback: number;
}

interface CandidateDetailsResponse {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  main_status: string;
  AI_report_link: string | null;
  CV_PDF_link: string | null;
  job_description_details: {
    job_profile_id: number;
    job_profile_title: string;
    vacancy_id: number;
    skills: string;
    values: string;
    knowledge: string;
    experience: string;
    certifications: string;
  };
  candidateScores: {
    skills_score: number | null;
    values_score: number | null;
    knowledge_score: number | null;
    experience_score: number | null;
    certifications_score: number | null;
  };
  selector_details: Array<{
    selector_id: number;
    selector_name: string;
    selector_email: string;
  }>;
  interview_process_details: InterviewProcess[];
  interview_details: Array<{
    interview_id: number;
    interview_status: string;
    interview_process_name: string;
    interview_date: string | null;
    meeting_link: string | null;
    time_slot: string | null;
    interview_user_details: Array<{
      interviewer_id: number;
      interviewer_name: string;
      interviewer_email: string;
      interview_user_comments: string | null;
      feedback_status: string;
      feedback_scores?: FeedbackScores;
    }>;
  }>;
  HR_Approval_details?: ApprovalDetails;
  DPT_head_Approval_details?: DPTHeadApprovalDetails;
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
  const [showDropModal, setShowDropModal] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);

  const [isRecruitModalOpen, setIsRecruitModalOpen] = useState(false);

  // New states for schedule modal
  const [isReschedule, setIsReschedule] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<
    InterviewSchedule | undefined
  >(undefined);
  const [preSelectedProcessId, setPreSelectedProcessId] = useState<string>("");
  const [preSelectedProcessName, setPreSelectedProcessName] =
    useState<string>("");

  const detailsRef = useRef<HTMLDivElement>(null);

  const currentUser = authService.getCurrentUser();
  const navigate = useNavigate();

  // State for notifications
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationType, setNotificationType] = useState<"success" | "error">(
    "success"
  );
  const [actionLoading, setActionLoading] = useState(false);

  // Pipeline steps configuration
  const getPipelineSteps = (): PipelineStep[] => {
    if (!candidateData) return [];

    const status = candidateData.main_status;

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
          name: "Interview Done",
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
          assignedTo:
            candidateData?.selector_details?.[0]?.selector_name || null,
        },
        {
          name: "Interview Processing",
          status: "done",
          person: null,
          assignedTo: null,
        },
        {
          name: "Interview Done",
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
          ? candidateData?.selector_details?.[0]?.selector_name || null
          : null,
      },
      {
        name: "Interview Processing",
        status: ["Interview_done", "Approved", "Interview_processing"].includes(
          status
        )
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

  // Handle Schedule button click from cards
  const handleSchedule = (
    processId: string,
    processName: string,
    schedule?: InterviewSchedule
  ) => {
    console.log("Schedule clicked:", { processId, processName, schedule });

    setIsReschedule(false);
    setPreSelectedProcessId(processId);
    setPreSelectedProcessName(processName);
    setSelectedSchedule(schedule);
    setIsModalOpen(true);
  };

  // Handle Reschedule button click from cards
  const handleReschedule = (
    interviewId: number,
    schedule?: InterviewSchedule
  ) => {
    console.log("Reschedule clicked:", { interviewId, schedule });

    setIsReschedule(true);
    setSelectedSchedule(schedule);
    setPreSelectedProcessId("");
    setPreSelectedProcessName("");
    setIsModalOpen(true);
  };
  const updateInterviewStatus = async (interviewId: number, status: string) => {
    try {
      const performedByUserId = authService.getCurrentUser();

      const response = await api.put("/interviews/toggle-status", {
        interview_Id: interviewId,
        status,
        performedByUserId,
      });

      console.log(" Interview status updated:", response.data);
    } catch (error) {
      console.error(" Failed to update interview status:", error);
    }
  };

  // Confirmation modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    interviewId: number;
    status: string;
    message: string;
  } | null>(null);
  const [loadingConfirm, setLoadingConfirm] = useState(false);

  const handleCancel = (interviewId: number) => {
    setConfirmAction({
      interviewId,
      status: "Canceled",
      message: "Are you sure you want to cancel this interview?",
    });
    setShowConfirmModal(true);
  };

  const handleNotAttend = (interviewId: number) => {
    setConfirmAction({
      interviewId,
      status: "Not_attended",
      message: "Are you sure the candidate did not attend the interview?",
    });
    setShowConfirmModal(true);
  };

  const handleDone = (interviewId: number) => {
    setConfirmAction({
      interviewId,
      status: "Done",
      message: "Mark this interview as Done?",
    });
    setShowConfirmModal(true);
  };

  // Handle Provide Feedback button click
  const handleProvideFeedback = (interviewId: number) => {
    console.log("Provide Feedback clicked:", interviewId);
    // Add your provide feedback logic here (navigation, modal, etc.)
  };

  // Handle View Feedback button click
  const handleViewFeedback = (interviewId: number) => {
    console.log("View Feedback clicked:", interviewId);
    navigate(
      `/candidates/candidatesDetails/${vacancyId}/${applicationId}/view_feedback`
    );
  };

  // Close modal handler
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsReschedule(false);
    setSelectedSchedule(undefined);
    setPreSelectedProcessId("");
    setPreSelectedProcessName("");
  };

  // Handle Approve (Shortlist) button click
  const handleApproveClick = async () => {
    if (!candidateData) return;
    try {
      setActionLoading(true);
      const response = await api.put(
        `/candidates/shortlisted/${candidateData.application_id}`,
        {
          userId: currentUser?.id,
        }
      );

      if (response.data?.success) {
        setNotificationMessage(
          `Candidate ${candidateData.candidate_name} shortlisted successfully`
        );
        setNotificationType("success");
        setShowNotification(true);

        // Wait 3 seconds before reload
        setTimeout(() => {
          setShowNotification(false);
          window.location.reload();
        }, 3000);
      } else {
        setNotificationMessage("Failed to shortlist candidate");
        setNotificationType("error");
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      }
    } catch (error: any) {
      setNotificationMessage("Something went wrong. Please try again.");
      setNotificationType("error");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Reject button click
  const handleRejectClick = async () => {
    if (!candidateData) return;
    try {
      setActionLoading(true);
      const response = await api.put(
        `/candidates/notshortlisted/${candidateData.application_id}`,
        {
          userId: currentUser?.id,
        }
      );

      if (response.data?.success) {
        setNotificationMessage(
          `Candidate ${candidateData.candidate_name} rejected successfully`
        );
        setNotificationType("success");
        setShowNotification(true);

        setTimeout(() => {
          setShowNotification(false);
          window.location.reload();
        }, 3000);
      } else {
        setNotificationMessage("Failed to reject candidate");
        setNotificationType("error");
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      }
    } catch (error: any) {
      setNotificationMessage("Something went wrong. Please try again.");
      setNotificationType("error");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDropClick = async () => {
    setShowDropModal(true);
  };

  const handleConfirmDrop = async () => {
    if (!candidateData) return;

    try {
      setIsDropping(true);

      const response = await api.post("/candidates/drop", {
        application_id: candidateData.application_id,
        performedByUserId: currentUser?.id,
      });

      if (response.data?.success) {
        setNotificationMessage(
          `Candidate ${candidateData.candidate_name} dropped successfully`
        );
        setNotificationType("success");
        setShowNotification(true);

        setTimeout(() => {
          setShowNotification(false);
          window.location.reload();
        }, 3000);
      } else {
        throw new Error(response.data?.error || "Failed to drop candidate");
      }
    } catch (error: any) {
      console.error("Drop candidate error:", error);
      setNotificationMessage(
        error.response?.data?.error ||
          error.message ||
          "Failed to drop candidate. Please try again."
      );
      setNotificationType("error");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } finally {
      setIsDropping(false);
      setShowDropModal(false);
    }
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

        const response = await api.get(
          `/candidates/full-details/${applicationId}`
        );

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
    knowledge: candidateData.candidateScores.knowledge_score || 0,
    skills: candidateData.candidateScores.skills_score || 0,
    values: candidateData.candidateScores.values_score || 0,
    experience: candidateData.candidateScores.experience_score || 0,
    certifications: candidateData.candidateScores.certifications_score || 0,
  };

  const jobDetails = candidateData.job_description_details;

  const getStatusDescription = (step: PipelineStep): string => {
    if (step.status === "rejected") {
      return "Rejected/Dropped";
    }

    if (step.name === "Shortlisted") {
      if (step.status === "done") {
        return `Shortlisted by ${step.assignedTo || "System"}`;
      }
      return `Pending - Assigned to ${
        candidateData?.selector_details?.[0]?.selector_name || "System"
      }`;
    }

    if (step.name === "Interview Processing") {
      if (step.status === "done") {
        return `Interview Processing: ${getInterviewProcessNames(
          candidateData.interview_process_details
        )}`;
      }
      return `Pending: ${getInterviewProcessNames(
        candidateData.interview_process_details
      )}`;
    }

    return step.status === "done" ? "Completed" : "Pending";
  };

  const getStatusBadgeText = (step: PipelineStep): string => {
    if (step.status === "rejected") return "Rejected";
    if (step.name === "Interview Processing" && step.status === "done")
      return "Started";
    if (step.name === "Interview Done" && step.status === "done") return "Done";
    if (step.status === "done") return "Done";
    return "Pending";
  };

  const renderStatusCards = () => {
    return pipelineSteps.map((step) => {
      // Skip Interview Done when it's pending
      if (step.name === "Interview Done" && step.status === "pending") {
        return null;
      } else if (
        step.name === "Interview Processing" &&
        step.status === "done" &&
        nextPendingStep?.name === "Approved"
      ) {
        return null;
      } else if (
        step.name === "Interview Processing" &&
        step.status === "done" &&
        nextPendingStep?.name === "Recruited"
      ) {
        return null;
      } else if (
        step.name === "Interview Processing" &&
        step.status === "done" &&
        nextPendingStep?.name === "Rejected"
      ) {
        return null;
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

      {/* Confirmation Modal */}
      {showConfirmModal && confirmAction && (
        <div className="fixed inset-0 flex items-center justify-center bg-blue-100/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-yellow-500 text-2xl font-semibold">
                    !
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  Confirm Action
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {confirmAction.message}
                </p>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  onClick={() => setShowConfirmModal(false)}
                  disabled={loadingConfirm}
                >
                  No
                </button>
                <button
                  className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition bg-blue-500 hover:bg-blue-600 ${
                    loadingConfirm ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  onClick={async () => {
                    if (!confirmAction) return;
                    setLoadingConfirm(true);
                    await updateInterviewStatus(
                      confirmAction.interviewId,
                      confirmAction.status
                    );
                    setLoadingConfirm(false);
                    setShowConfirmModal(false);
                    setConfirmAction(null);
                    // Optionally reload or update state here
                    window.location.reload();
                  }}
                  disabled={loadingConfirm}
                >
                  {loadingConfirm ? "Processing..." : "Yes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drop Candidate Confirmation Modal */}
      {showDropModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-blue-100/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-red-500 text-2xl font-semibold">!</span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  Drop Candidate
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Are you sure you want to drop {candidateData?.candidate_name}?
                  This action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  onClick={() => setShowDropModal(false)}
                  disabled={isDropping}
                >
                  Cancel
                </button>
                <button
                  className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition bg-red-500 hover:bg-red-600 ${
                    isDropping ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  onClick={handleConfirmDrop}
                  disabled={isDropping}
                >
                  {isDropping ? "Dropping..." : "Yes, Drop"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal - Updated with new props */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                scheduleData={selectedSchedule as any}
                isReschedule={isReschedule}
                preSelectedProcessId={preSelectedProcessId}
                preSelectedProcessName={preSelectedProcessName}
              />
            )}

            {/* Approval Modal */}
            {candidateData && (
              <ApprovalModal
                isOpen={isApprovalModalOpen}
                onClose={() => setIsApprovalModalOpen(false)}
                candidateName={candidateData.candidate_name}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onApprovalChange={() => {
                  window.location.reload();
                }}
              />
            )}

            {/* Recruit Modal */}
            {candidateData && (
              <RecruitModal
                isOpen={isRecruitModalOpen}
                onClose={() => setIsRecruitModalOpen(false)}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                applicationId={candidateData.application_id}
              />
            )}

            {/* Candidate Header Card */}
            <CandidateHeaderCard
              candidateName={candidateData.candidate_name}
              candidateEmail={candidateData.candidate_email}
              candidatePhoneNumber={candidateData.candidate_phone_number}
              jobProfileTitle={
                candidateData.job_description_details.job_profile_title
              }
              mainStatus={candidateData.main_status}
              nextPendingStep={nextPendingStep}
              selectorDetails={candidateData.selector_details}
              currentUserId={currentUser?.id}
              HR_Approval_details={candidateData.HR_Approval_details}
              DPT_head_Approval_details={
                candidateData.DPT_head_Approval_details
              }
              actionLoading={actionLoading}
              onApproveClick={handleApproveClick}
              onRejectClick={handleRejectClick}
              onScheduleClick={() => setIsModalOpen(true)}
              onRecruitClick={() => setIsRecruitModalOpen(true)}
              onDropClick={handleDropClick} // <-- Updated to use the new handler
              onApprovalModalOpen={() => setIsApprovalModalOpen(true)}
              showStatusInfo={true}
            />

            {/* Centered Chevron Down Button */}
            <div className="flex justify-center mb-6 sm:mb-8">
              <button
                onClick={scrollToDetails}
                className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronDown
                  size={20}
                  className="animate-bounce sm:w-6 sm:h-6"
                />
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

            {/* Interview Process Cards - Updated with all handlers */}
            {(nextPendingStep?.name === "Interview Processing" ||
              nextPendingStep?.name === "Interview Done") && (
              <InterviewProcessCards
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                onSchedule={handleSchedule as any}
                onReschedule={handleReschedule as any}
                onCancel={handleCancel}
                onNotAttend={handleNotAttend}
                onProvideFeedback={handleProvideFeedback}
                onViewFeedback={handleViewFeedback}
                onDone={handleDone}
              />
            )}

            {/* Approval Status Card */}
            {candidateData.main_status === "Interview_done" && (
              <ApprovalStatusCard
                hrApprovalDetails={candidateData.HR_Approval_details}
                dptHeadApprovalDetails={candidateData.DPT_head_Approval_details}
              />
            )}
          </div>
        </div>
      ) : (
        /* Second View - Candidate Details */
        <div ref={detailsRef} className="min-h-screen p-3 sm:p-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {/* Schedule Modal - Updated */}
            {candidateData && (
              <ScheduleModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                scheduleData={selectedSchedule as any}
                isReschedule={isReschedule}
                preSelectedProcessId={preSelectedProcessId}
                preSelectedProcessName={preSelectedProcessName}
              />
            )}

            {/* Approval Modal */}
            {candidateData && (
              <ApprovalModal
                isOpen={isApprovalModalOpen}
                onClose={() => setIsApprovalModalOpen(false)}
                candidateName={candidateData.candidate_name}
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                onApprovalChange={() => {
                  window.location.reload();
                }}
              />
            )}

            {/* Recruit Modal */}
            {candidateData && (
              <RecruitModal
                isOpen={isRecruitModalOpen}
                onClose={() => setIsRecruitModalOpen(false)}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                applicationId={candidateData.application_id}
              />
            )}

            {/* Candidate Header Card */}
            <CandidateHeaderCard
              candidateName={candidateData.candidate_name}
              candidateEmail={candidateData.candidate_email}
              candidatePhoneNumber={candidateData.candidate_phone_number}
              jobProfileTitle={
                candidateData.job_description_details.job_profile_title
              }
              mainStatus={candidateData.main_status}
              nextPendingStep={nextPendingStep}
              selectorDetails={candidateData.selector_details}
              currentUserId={currentUser?.id}
              HR_Approval_details={candidateData.HR_Approval_details}
              DPT_head_Approval_details={
                candidateData.DPT_head_Approval_details
              }
              actionLoading={actionLoading}
              onApproveClick={handleApproveClick}
              onRejectClick={handleRejectClick}
              onScheduleClick={() => setIsModalOpen(true)}
              onRecruitClick={() => setIsRecruitModalOpen(true)}
              onDropClick={handleDropClick} // <-- Updated to use the new handler
              onApprovalModalOpen={() => setIsApprovalModalOpen(true)}
              showStatusInfo={true}
            />

            {/* Rest of the detailed view continues here... */}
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
                Job Description -{" "}
                {candidateData.job_description_details.job_profile_title}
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

            {/* Feedback Card */}
            <FeedbackCard
              interviewDetails={candidateData.interview_details}
              mainStatus={candidateData.main_status}
            />

            {/* Centered Chevron Up Button */}
            <div className="flex justify-center my-6 sm:my-8">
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
                    <p className="text-xs sm:text-sm font-medium text-gray-700 mt-2 sm:mt-3 text-center max-w-[1200px] sm:max-w-[150px]">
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
            <div className="space-y-3 sm:space-y-4">{renderStatusCards()}</div>

            {/* Interview Process Cards - Updated with all handlers */}
            {(nextPendingStep?.name === "Interview Processing" ||
              nextPendingStep?.name === "Interview Done") && (
              <InterviewProcessCards
                applicationId={candidateData.application_id}
                vacancyId={vacancyId || ""}
                candidateName={candidateData.candidate_name}
                candidateEmail={candidateData.candidate_email}
                onSchedule={handleSchedule as any}
                onReschedule={handleReschedule as any}
                onCancel={handleCancel}
                onNotAttend={handleNotAttend}
                onProvideFeedback={handleProvideFeedback}
                onViewFeedback={handleViewFeedback}
                onDone={handleDone}
              />
            )}

            {/* Approval Status Card */}
            {candidateData.main_status === "Interview_done" && (
              <ApprovalStatusCard
                hrApprovalDetails={candidateData.HR_Approval_details}
                dptHeadApprovalDetails={candidateData.DPT_head_Approval_details}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
