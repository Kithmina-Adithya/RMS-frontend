import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";

interface InterviewProcessDetail {
  interview_process_id: number;
  interview_process_name: string;
  is_process_active: boolean;
  schedulable: boolean;
}

interface InterviewUserDetails {
  interview_user_id: number;
  interview_user_name: string;
  interview_user_email: string;
  interview_user_comments?: string | null;
  feedback_status?: string;
}

interface InterviewSchedule {
  interview_id: number;
  candidate_id: number;
  application_id: number;
  interview_status: string;
  interview_user: InterviewUserDetails[] | null;
  interview_date: string | null;
  time_slot: string | null;
  meeting_URL: string | null;
  interview_process_details: InterviewProcessDetail[];
  candidate_name?: string | null;
  candidate_email?: string | null;
}

interface CurrentUser {
  id: number;
  role_id: number;
}

interface InterviewMenuButtonsProps {
  schedule: InterviewSchedule;
  currentUser: CurrentUser | null;
  vacancyId?: string;
  onSchedule?: (
    processId: string,
    processName: string,
    schedule?: InterviewSchedule
  ) => void;
  onReschedule?: (interviewId: number, schedule?: InterviewSchedule) => void;
  onCancel?: (interviewId: number) => void;
  onNotAttend?: (interviewId: number) => void;
  onProvideFeedback?: (interviewId: number) => void;
  onViewFeedback?: (interviewId: number) => void;
  onDone?: (interviewId: number) => void;
  onClose: () => void;
  menuRef?: (el: HTMLDivElement | null) => void;
}

const InterviewMenuButtons: React.FC<InterviewMenuButtonsProps> = ({
  schedule,
  currentUser,
  vacancyId,
  onSchedule,
  onReschedule,
  onCancel,
  onNotAttend,
  onViewFeedback,
  onDone,
  onClose,
  menuRef,
}) => {
  const navigate = useNavigate();
  const status = schedule.interview_status?.toLowerCase();
  const [isMovingToApproval, setIsMovingToApproval] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [errorNotification, setErrorNotification] = useState<string | null>(
    null
  );

  const isInterviewer = schedule.interview_user?.some(
    (user) => user.interview_user_id === currentUser?.id
  );
  const isHR = currentUser?.role_id === 2;

  const processDetails = schedule.interview_process_details[0];

  const handleRescheduleClick = async () => {
    console.log("Reschedule clicked for interview ID:", schedule.interview_id);

    if (!schedule.application_id) {
      console.warn("application_id is missing, using existing schedule data");
      onReschedule?.(schedule.interview_id, schedule);
      onClose();
      return;
    }

    try {
      const response = await api.get(
        `/candidates/full-details/${schedule.application_id}`,
        {
          params: {
            vacancy_id: vacancyId,
            userId: currentUser?.id,
          },
        }
      );
      const interviewsArray = response.data?.data || [];
      const currentInterview = interviewsArray.find(
        (int: InterviewSchedule) => int.interview_id === schedule.interview_id
      );
      onReschedule?.(schedule.interview_id, currentInterview || schedule);
    } catch (error) {
      console.error("Error fetching interview details:", error);
      onReschedule?.(schedule.interview_id, schedule);
    } finally {
      onClose();
    }
  };

  const handleScheduleClick = () => {
    console.log("Schedule clicked");
    console.log("Process details:", processDetails);
    console.log("Schedule object:", schedule);

    if (processDetails && onSchedule) {
      onSchedule(
        processDetails.interview_process_id.toString(),
        processDetails.interview_process_name,
        schedule
      );
    } else {
      console.error("Process details are missing for scheduling.");
    }
    onClose();
  };

  const handleMoveToApproval = async () => {
    if (!schedule.application_id || !currentUser?.id) {
      console.error("Missing application_id or user_id");
      setErrorNotification("Missing required information to move candidate.");
      setTimeout(() => setErrorNotification(null), 6000);
      return;
    }

    try {
      setIsMovingToApproval(true);

      const response = await api.post("/candidates/move-candidate", {
        application_id: schedule.application_id,
        performedByUserId: currentUser.id,
      });

      if (response.data?.success) {
        setSuccessMessage(
          response.data.message || "Successfully moved candidate to approval"
        );
        setShowNotification(true);

        setTimeout(() => {
          setShowNotification(false);
          setSuccessMessage(null);
          onClose();
          window.location.reload();
        }, 3000);
      } else {
        throw new Error(
          response.data?.error ||
            response.data?.message ||
            "Failed to move candidate to approval"
        );
      }
    } catch (error: any) {
      console.error("Error moving candidate to approval:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);

      let message = "Failed to move candidate to approval. Please try again.";

      if (error.code === "ECONNABORTED") {
        message =
          "Request timeout - the server is taking too long to respond. Please try again.";
      } else if (error.response?.data?.error) {
        message = error.response.data.error;
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }

      setErrorNotification(message);
      setTimeout(() => setErrorNotification(null), 6000);
    } finally {
      setIsMovingToApproval(false);
    }
  };

  return (
    <>
      {/* Success Notification */}
      {showNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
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
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">
                {successMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 6s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11h2v4h-2V7zm0 6h2v2h-2v-2z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">
                {errorNotification}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Animation CSS */}
      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      <div
        ref={menuRef}
        className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[160px] flex flex-col gap-1"
      >
        {isHR && (
          <>
            {/* PENDING - Schedule */}
            {status === "pending" && (
              <button
                onClick={handleScheduleClick}
                className="block w-full text-left px-12 py-2 text-sm font-medium border rounded-lg transition-colors text-green-700 hover:bg-green-50 border-gray-300"
              >
                Schedule
              </button>
            )}

            {/* SCHEDULED / RESCHEDULED */}
            {["scheduled", "rescheduled"].includes(status || "") && (
              <>
                <button
                  onClick={handleRescheduleClick}
                  className="block w-full text-left px-10 py-2 text-sm font-medium border rounded-lg transition-colors text-blue-700 hover:bg-blue-50 border-gray-300"
                >
                  Reschedule
                </button>

                <button
                  onClick={() => {
                    onCancel?.(schedule.interview_id);
                    onClose();
                  }}
                  className="block w-full text-left px-10 py-2 text-sm text-red-700 hover:bg-red-50 font-medium border border-gray-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>

                <button
                  onClick={() => {
                    onNotAttend?.(schedule.interview_id);
                    onClose();
                  }}
                  className="block w-full text-left px-10 py-2 text-sm text-orange-700 hover:bg-orange-50 font-medium border border-gray-300 rounded-lg transition-colors"
                >
                  Not Attend
                </button>

                <button
                  onClick={() => {
                    onDone?.(schedule.interview_id);
                    onClose();
                  }}
                  className="block w-full text-left px-10 py-2 text-sm text-green-700 hover:bg-green-50 font-medium border border-gray-300 rounded-lg transition-colors"
                >
                  Done
                </button>
              </>
            )}

            {/* CANCELED / NOT ATTEND */}
            {(status === "canceled" ||
              status === "not_attended" ||
              status === "cancelled" ||
              status === "not_attend") && (
              <button
                onClick={handleRescheduleClick}
                className="block w-full text-left px-8 py-2 text-sm font-medium border rounded-lg transition-colors text-blue-700 hover:bg-blue-50 border-gray-300"
              >
                Reschedule
              </button>
            )}
          </>
        )}

        {/* DONE */}
        {status === "done" && (
          <>
            {isInterviewer &&
              (() => {
                const currentInterviewer = schedule.interview_user?.find(
                  (user) => user.interview_user_id === currentUser?.id
                );

                const feedbackGiven =
                  currentInterviewer?.feedback_status?.toLowerCase() === "done";

                if (!feedbackGiven) {
                  return (
                    <button
                      onClick={() => {
                        navigate(
                          `/candidates/candidatesDetails/${vacancyId}/${schedule.application_id}/feedback`,
                          {
                            state: {
                              interviewData: {
                                interview_id: schedule.interview_id,
                                application_id: schedule.application_id,
                                user_id: currentUser?.id,
                                candidateName: schedule.candidate_name,
                                candidateEmail: schedule.candidate_email,
                                processName:
                                  schedule.interview_process_details[0]
                                    ?.interview_process_name ||
                                  "Interview Process",
                              },
                            },
                          }
                        );
                        onClose();
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 font-medium border border-gray-300 rounded-lg transition-colors"
                    >
                      Provide Feedback
                    </button>
                  );
                }

                return null;
              })()}

            <button
              onClick={() => {
                onViewFeedback?.(schedule.interview_id);
                onClose();
              }}
              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium border border-gray-300 rounded-lg transition-colors"
            >
              View Feedback
            </button>

            {isHR && (
              <button
                onClick={handleMoveToApproval}
                disabled={isMovingToApproval}
                className={`block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 font-medium border border-gray-300 rounded-lg transition-colors ${
                  isMovingToApproval ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isMovingToApproval ? "Moving..." : "Move to Approval"}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default InterviewMenuButtons;
