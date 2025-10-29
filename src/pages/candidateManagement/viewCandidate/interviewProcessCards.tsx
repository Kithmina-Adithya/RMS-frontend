import React, { useEffect, useState, useRef } from "react";
import {
  Calendar,
  Users,
  Briefcase,
  Clock,
  MoreVertical,
  Video,
} from "lucide-react";
import api from "../../../services/api";
import { authService } from "../../../services/auth";
import InterviewMenuButtons from "./interviewMenuButtons";

// -------------------- INTERFACES --------------------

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

interface InterviewDetail {
  interview_id: number;
  interview_status: string;
  interview_process_name: string;
  interview_date: string;
  meeting_link: string;
  time_slot?: string | null;
  interview_user_details?: Array<{
    interviewer_id: number;
    interviewer_name: string;
    interviewer_email: string;
    interview_user_comments?: string | null;
    feedback_status?: string;
  }>;
}

interface InterviewSchedule {
  interview_id?: number;
  interview_status?: string;
  interview_user?: InterviewUserDetails[] | null;
  interview_date?: string | null;
  time_slot?: string | null;
  meeting_URL?: string | null;
  interview_process_details: InterviewProcessDetail[];
  candidate_id?: number;
  application_id?: number;
  candidate_name?: string;
  candidate_email?: string;
}

interface FullCandidateDetailsResponse {
  success: boolean;
  data: {
    application_id: number;
    candidate_id: number;
    candidate_name: string;
    candidate_email: string;
    candidate_phone_number: string;
    main_status: string;
    interview_process_details: InterviewProcessDetail[] | null;
    interview_details: InterviewDetail[] | null;
    HR_Approval_details?: {
      HR_approval_status: string;
      comments: string;
    };
    DPT_head_Approval_details?: {
      DPT_head_approval_status: string;
      comments: string;
    };
  };
}

interface InterviewProcessCardsProps {
  applicationId: number;
  vacancyId?: string;
  candidateName?: string;
  candidateEmail?: string;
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
}

// -------------------- COMPONENT --------------------

const InterviewProcessCards: React.FC<InterviewProcessCardsProps> = ({
  applicationId,
  vacancyId,
  onSchedule,
  onReschedule,
  onCancel,
  onNotAttend,
  onProvideFeedback,
  onViewFeedback,
  onDone,
}) => {
  const [interviewSchedules, setInterviewSchedules] = useState<
    InterviewSchedule[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const menuRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const currentUser = authService.getCurrentUser();
  const [mainStatus, setMainStatus] = useState<string>("");

  const isHR = currentUser?.role_id === 2;

  const isInterviewer = interviewSchedules.some((schedule) =>
    schedule.interview_user?.some(
      (interviewer) => interviewer.interview_user_id === currentUser?.id
    )
  );

  // -------------------- FETCH DATA --------------------

  const fetchInterviewSchedules = async () => {
    try {
      setLoading(true);
      const response = await api.get<FullCandidateDetailsResponse>(
        `/candidates/full-details/${applicationId}`
      );

      const candidateData = response.data?.data;

      // Store main status
      setMainStatus(candidateData.main_status);

      const processCards: InterviewSchedule[] = (
        candidateData.interview_process_details ?? []
      ).map((process) => {
        const matchedInterview = (candidateData.interview_details ?? []).find(
          (int) => int.interview_process_name === process.interview_process_name
        );

        const interviewUsers: InterviewUserDetails[] = (
          matchedInterview?.interview_user_details ?? []
        ).map((u) => ({
          interview_user_id: u.interviewer_id,
          interview_user_name: u.interviewer_name,
          interview_user_email: u.interviewer_email,
          interview_user_comments: u.interview_user_comments,
          feedback_status: u.feedback_status,
        }));

        return {
          interview_id: matchedInterview?.interview_id,
          interview_status: matchedInterview?.interview_status || "Pending",
          interview_user: interviewUsers,
          interview_date: matchedInterview?.interview_date || "N/A",
          time_slot: matchedInterview?.time_slot || "N/A",
          meeting_URL: matchedInterview?.meeting_link || null,
          interview_process_details: [process],
          candidate_id: candidateData.candidate_id,
          application_id: candidateData.application_id,
          candidate_name: candidateData.candidate_name,
          candidate_email: candidateData.candidate_email,
        };
      });

      setInterviewSchedules(processCards);
    } catch (err: any) {
      console.error("Error fetching full details:", err);
      setError("Failed to load interview details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (applicationId) fetchInterviewSchedules();
  }, [applicationId]);

  // -------------------- CLOSE MENU OUTSIDE CLICK --------------------

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      let isClickInsideMenu = false;
      Object.values(menuRefs.current).forEach((ref) => {
        if (ref && ref.contains(e.target as Node)) {
          isClickInsideMenu = true;
        }
      });
      if (!isClickInsideMenu) setOpenMenuId(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // -------------------- HELPERS --------------------

  const getIconForProcess = (processName: string) => {
    const name = processName.toLowerCase();
    if (name.includes("hr")) return <Users className="w-5 h-5" />;
    if (name.includes("technical")) return <Briefcase className="w-5 h-5" />;
    return <Briefcase className="w-5 h-5" />;
  };

  const getStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-green-50 border-green-200";
      case "rescheduled":
        return "bg-blue-50 border-blue-200";
      case "pending":
        return "bg-yellow-50 border-yellow-200";
      case "done":
        return "bg-purple-50 border-purple-200";
      case "canceled":
        return "bg-red-50 border-red-200";
      case "not_attended":
        return "bg-gray-50 border-gray-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-green-100 text-green-800";
      case "rescheduled":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "done":
        return "bg-purple-100 text-purple-800";
      case "canceled":
        return "bg-red-100 text-red-800";
      case "not_attend":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status?: string) => {
    const map: Record<string, string> = {
      not_attend: "Not Attended",
      interview_processing: "Processing",
    };
    const key = status?.toLowerCase() || "";
    return (
      map[key] ||
      (status
        ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
        : "Pending")
    );
  };

  // -------------------- RENDER --------------------

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
        <p className="text-gray-600 text-center">
          Loading interview processes...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-4 rounded-lg shadow-sm mb-6">
        <p className="text-red-600 text-center">{error}</p>
      </div>
    );
  }

  if (interviewSchedules.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
        <p className="text-gray-600 text-center">
          No interview schedules found
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {interviewSchedules.map((schedule) => (
          <div
            key={
              schedule.interview_id ||
              schedule.interview_process_details[0].interview_process_id
            }
            className={`border rounded-lg transition-all h-full flex flex-col overflow-hidden ${getStatusColor(
              schedule.interview_status
            )}`}
          >
            <div className="p-4 flex flex-col h-full">
              {/* HEADER */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="text-gray-600 mt-0.5 flex-shrink-0">
                    {getIconForProcess(
                      schedule.interview_process_details[0]
                        .interview_process_name
                    )}
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm break-words">
                    {
                      schedule.interview_process_details[0]
                        .interview_process_name
                    }
                  </h4>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusBadgeColor(
                      schedule.interview_status
                    )}`}
                  >
                    {getStatusText(schedule.interview_status)}
                  </span>

                  {/* MENU */}
                  <div className="relative">
                    {isHR && (
                      <>
                        {(mainStatus === "Interview_processing" ||
                          mainStatus === "Selected") && (
                          <button
                            onClick={() =>
                              setOpenMenuId(
                                openMenuId === schedule.interview_id
                                  ? null
                                  : schedule.interview_id ?? null
                              )
                            }
                            className="p-1.5 text-gray-600 hover:bg-gray-50 rounded transition-colors"
                            title="More options"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                    {openMenuId === schedule.interview_id &&
                      (mainStatus === "Interview_processing" ||
                        mainStatus === "Selected") && (
                        <InterviewMenuButtons
                          schedule={schedule as any}
                          currentUser={currentUser}
                          vacancyId={vacancyId}
                          onSchedule={onSchedule as any}
                          onReschedule={onReschedule as any}
                          onCancel={onCancel}
                          onNotAttend={onNotAttend}
                          onProvideFeedback={onProvideFeedback}
                          onViewFeedback={onViewFeedback}
                          onDone={onDone}
                          onClose={() => setOpenMenuId(null)}
                          menuRef={(el: HTMLDivElement | null) => {
                            if (el && schedule.interview_id != null)
                              menuRefs.current[schedule.interview_id] = el;
                          }}
                        />
                      )}
                  </div>
                </div>
              </div>

              {/* CONTENT */}
              <div className="flex-1 space-y-3">
                {schedule.interview_status?.toLowerCase() === "pending" && (
                  <div className="py-6 px-3 text-center">
                    <div className="text-4xl mb-2">⏳</div>
                    <p className="text-gray-600 font-medium text-sm">
                      Waiting for scheduled meeting
                    </p>
                  </div>
                )}

                {/* DATE */}
                {schedule.interview_status?.toLowerCase() !== "pending" && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    <span className="text-gray-700 font-medium">
                      {schedule.interview_date &&
                      schedule.interview_date !== "N/A"
                        ? schedule.interview_date
                        : "Date not scheduled"}
                    </span>
                  </div>
                )}

                {/* TIME */}
                {schedule.interview_status?.toLowerCase() !== "pending" && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    <span className="text-gray-700 font-medium">
                      {schedule.time_slot && schedule.time_slot !== "N/A"
                        ? schedule.time_slot
                        : "Time not scheduled"}
                    </span>
                  </div>
                )}

                {/* MEETING LINK */}
                {(isInterviewer || isHR) && (
                  <>
                {schedule.meeting_URL &&
                  ["scheduled", "rescheduled"].includes(
                    schedule.interview_status?.toLowerCase() || ""
                  ) && (
                    <div className="pt-2">
                      <a
                        href={schedule.meeting_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-sm hover:shadow-md"
                      >
                        <Video className="w-4 h-4" />
                        Join Meeting
                      </a>
                    </div>
                  )}
                  </>
                )}

                {/* INTERVIEWERS */}
                {["scheduled", "rescheduled", "done"].includes(
                  schedule.interview_status?.toLowerCase() || ""
                ) && (
                  <div className="pt-2 border-t border-gray-300">
                    <p className="text-xs text-gray-600 mb-2 font-semibold">
                      Interviewers
                    </p>
                    {schedule.interview_user &&
                    schedule.interview_user.length > 0 ? (
                      <div className="flex items-start gap-2">
                        <Users className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="text-sm text-gray-700">
                          {schedule.interview_user
                            .map((user) => user.interview_user_name)
                            .join(", ")}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <Users className="w-4 h-4 text-gray-600 mt-0.5" />
                        <div className="text-sm text-gray-700">
                          No interviewers assigned
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* FEEDBACK STATUS */}
                {schedule.interview_status?.toLowerCase() === "done" && (
                  <div className="pt-2 border-t border-gray-300">
                    <p className="text-xs text-gray-600 mb-1 font-semibold">
                      Feedback Status
                    </p>
                    {schedule.interview_user &&
                    schedule.interview_user.length > 0 ? (
                      <div className="space-y-1">
                        {schedule.interview_user.map((user, index) => (
                          <div key={index} className="text-sm">
                            <span className="font-medium text-gray-800">
                              {user.interview_user_name}:{" "}
                            </span>
                            <span
                              className={`font-semibold ${
                                user.feedback_status === "Done"
                                  ? "text-green-600"
                                  : "text-yellow-600"
                              }`}
                            >
                              {user.feedback_status === "Done"
                                ? "Done"
                                : "Pending"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-gray-800">
                        No feedback data
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InterviewProcessCards;
