import React from "react";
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

  const isInterviewer = schedule.interview_user?.some(
    (user) => user.interview_user_id === currentUser?.id
  );
  const isHR = currentUser?.role_id === 2;

  // Get the current process details
  const processDetails = schedule.interview_process_details[0];

  const handleRescheduleClick = async () => {
    console.log("Reschedule clicked for interview ID:", schedule.interview_id);

    // Only fetch full details if application_id is available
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

    // For pending interviews, we don't need to fetch full details
    // Just pass the process info and schedule object directly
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

  return (
    <div
      ref={menuRef}
      className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[160px] flex flex-col gap-1"
    >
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
                        `/candidates/candidatesDetails/${vacancyId}/feedback`,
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
              onClick={() => {
                onDone?.(schedule.interview_id);
                onClose();
              }}
              className="block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 font-medium border border-gray-300 rounded-lg transition-colors"
            >
              Move to Approval
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default InterviewMenuButtons;
