import React, { useEffect, useState, useRef } from "react";
import {
  Calendar,
  Users,
  Briefcase,
  Clock,
  MoreVertical,
  Video,
} from "lucide-react";
import api from "../../services/api";
import { authService } from "../../services/auth";
import { useNavigate } from "react-router-dom";

interface InterviewProcessDetail {
  interview_process_id: number;
  interview_process_name: string;
  is_process_active: boolean;
}

interface InterviewSchedule {
  interview_id: number;
  candidate_id: number;
  application_id: number;
  interview_status: string;
  interview_user: string | null;
  interview_date: string;
  time_slot: string;
  meeting_URL: string | null;
  interview_process_details: InterviewProcessDetail[];
  interviewers?: string[];
  feedbackStatus?: string;
  feedback?: string;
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

  const getDummyData = () => {
    return [
      {
        interview_id: 1,
        candidate_id: 1,
        application_id: applicationId,
        interview_status: "scheduled",
        interview_user: "John Doe",
        interview_date: "2025-10-25",
        time_slot: "10:00 AM - 11:00 AM",
        meeting_URL: "https://meet.google.com/abc-defg-hij",
        interview_process_details: [
          {
            interview_process_id: 1,
            interview_process_name: "HR Round",
            is_process_active: true,
          },
        ],
        interviewers: ["Samoda Prabath", "Thavindu Perera"],
      },
      {
        interview_id: 2,
        candidate_id: 1,
        application_id: applicationId,
        interview_status: "pending",
        interview_user: null,
        interview_date: "N/A",
        time_slot: "N/A",
        meeting_URL: null,
        interview_process_details: [
          {
            interview_process_id: 2,
            interview_process_name: "Technical Round",
            is_process_active: true,
          },
        ],
        interviewers: [],
      },
      {
        interview_id: 3,
        candidate_id: 1,
        application_id: applicationId,
        interview_status: "completed",
        interview_user: "Jane Doe",
        interview_date: "2025-10-15",
        time_slot: "02:00 PM - 03:00 PM",
        meeting_URL: "https://meet.google.com/xyz-uvwx-yz",
        interview_process_details: [
          {
            interview_process_id: 3,
            interview_process_name: "Final Round",
            is_process_active: true,
          },
        ],
        interviewers: ["Emma Wilson"],
        feedbackStatus: "Pending",
      },
    ];
  };
  const navigate = useNavigate();

  const fetchInterviewSchedules = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!applicationId || !vacancyId) {
        setInterviewSchedules(getDummyData());
        setLoading(false);
        return;
      }

      const response = await api.get(`/candidates/schedule/${applicationId}`, {
        params: {
          vacancy_id: vacancyId,
          userId: currentUser?.id,
        },
      });

      if (
        response.data?.success &&
        response.data?.data &&
        response.data.data.length > 0
      ) {
        setInterviewSchedules(response.data.data);
      } else {
        setInterviewSchedules(getDummyData());
      }
    } catch (err: any) {
      console.error("Error fetching interview schedules:", err);
      setInterviewSchedules(getDummyData());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviewSchedules();
  }, [applicationId, vacancyId, currentUser?.id]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      let isClickInsideMenu = false;

      Object.values(menuRefs.current).forEach((ref) => {
        if (ref && ref.contains(e.target as Node)) {
          isClickInsideMenu = true;
        }
      });

      if (!isClickInsideMenu) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getIconForProcess = (processName: string) => {
    const name = processName.toLowerCase();
    if (name.includes("hr")) return <Users className="w-5 h-5" />;
    if (name.includes("technical")) return <Briefcase className="w-5 h-5" />;
    return <Briefcase className="w-5 h-5" />;
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-green-50 border-green-200";
      case "rescheduled":
        return "bg-orange-50 border-orange-200";
      case "pending":
        return "bg-yellow-50 border-yellow-200";
      case "interview_processing":
        return "bg-blue-50 border-blue-200";
      case "completed":
        return "bg-purple-50 border-purple-200";
      case "cancelled":
        return "bg-red-50 border-red-200";
      case "not_attend":
        return "bg-gray-50 border-gray-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-green-100 text-green-800";
      case "rescheduled":
        return "bg-orange-100 text-orange-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "interview_processing":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "not_attend":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      not_attend: "Not Attended",
      interview_processing: "Processing",
    };
    return (
      statusMap[status?.toLowerCase()] ||
      status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() ||
      "Pending"
    );
  };

  const renderMenuButtons = (schedule: InterviewSchedule) => {
    const status = schedule.interview_status?.toLowerCase();

    return (
      <div
        ref={(el) => {
          if (el) menuRefs.current[schedule.interview_id] = el;
        }}
        className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-lg shadow-lg p-1 min-w-[180px] flex flex-col gap-1"
      >
        {status === "pending" && (
          <button
            onClick={() => {
              onSchedule?.(
                `process-${schedule.interview_id}`,
                schedule.interview_process_details[0]?.interview_process_name ||
                  "Interview",
                schedule
              );
              setOpenMenuId(null);
            }}
            className="block w-full text-left px-10 py-2 text-sm text-gray-700 hover:bg-blue-50 font-medium transition-colors border border-gray-300 rounded-lg"
          >
            Schedule
          </button>
        )}

        {status === "scheduled" && (
          <>
            <button
              onClick={() => {
                onReschedule?.(schedule.interview_id, schedule);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-gray-700 hover:bg-blue-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Reschedule
            </button>
            <button
              onClick={() => {
                onCancel?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-red-700 hover:bg-red-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onNotAttend?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-orange-700 hover:bg-orange-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Not Attend
            </button>
            <button
              onClick={() => {
                onDone?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-green-700 hover:bg-green-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Done
            </button>
          </>
        )}

        {status === "rescheduled" && (
          <>
            <button
              onClick={() => {
                onReschedule?.(schedule.interview_id, schedule);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-gray-700 hover:bg-blue-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Reschedule
            </button>
            <button
              onClick={() => {
                onCancel?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-red-700 hover:bg-red-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onNotAttend?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-orange-700 hover:bg-orange-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Not Attend
            </button>
            <button
              onClick={() => {
                onDone?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-8 py-2 text-sm text-green-700 hover:bg-green-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Done
            </button>
          </>
        )}

        {(status === "canceled" || status === "not_attended") && (
          <button
            onClick={() => {
              onSchedule?.(
                `process-${schedule.interview_id}`,
                schedule.interview_process_details[0]?.interview_process_name ||
                  "Interview",
                schedule
              );
              setOpenMenuId(null);
              
            }}
            className="block w-full text-left px-8 py-2 text-sm text-gray-700 hover:bg-blue-50 font-medium transition-colors border border-gray-300 rounded-lg"
          >
            Schedule
          </button>
        )}

        {status === "done" && (
          <>
            <button
              onClick={() => {
                onProvideFeedback?.(schedule.interview_id);
                setOpenMenuId(null);
                navigate(`/candidates/candidatesDetails/${vacancyId}/feedback`, {
                
              });
              }}
              className="block w-full text-left px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              Provide Feedback
            </button>
            <button
              onClick={() => {
                onViewFeedback?.(schedule.interview_id);
                setOpenMenuId(null);
              }}
              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium transition-colors border border-gray-300 rounded-lg"
            >
              View Feedback
            </button>
          </>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
        <p className="text-gray-600 text-center">
          Loading interview processes...
        </p>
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
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Interview Schedules
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {interviewSchedules.map((schedule) => (
          <div
            key={schedule.interview_id}
            className={`border rounded-lg transition-all h-full flex flex-col overflow-hidden ${getStatusColor(
              schedule.interview_status
            )}`}
          >
            <div className="p-4 flex flex-col h-full">
              {/* Header with Title and Status */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="text-gray-600 mt-0.5 flex-shrink-0">
                    {schedule.interview_process_details.length > 0 ? (
                      getIconForProcess(
                        schedule.interview_process_details[0]
                          .interview_process_name
                      )
                    ) : (
                      <Briefcase className="w-5 h-5" />
                    )}
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm break-words">
                    {schedule.interview_process_details.length > 0
                      ? schedule.interview_process_details[0]
                          .interview_process_name
                      : "Interview"}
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

                  {/* Toggle Menu Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setOpenMenuId(
                          openMenuId === schedule.interview_id
                            ? null
                            : schedule.interview_id
                        );
                      }}
                      className="p-1.5 text-gray-600 hover:bg-gray-50 rounded transition-colors"
                      title="More options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Dropdown Menu */}
                    {openMenuId === schedule.interview_id &&
                      renderMenuButtons(schedule)}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 space-y-3">
                {/* Pending Status - Waiting Message */}
                {schedule.interview_status?.toLowerCase() === "pending" && (
                  <div className="py-6 px-3 text-center">
                    <div className="text-4xl mb-2">⏳</div>
                    <p className="text-gray-600 font-medium text-sm">
                      Waiting for scheduled meeting
                    </p>
                  </div>
                )}

                {/* Date */}
                {schedule.interview_status?.toLowerCase() !== "pending" &&
                schedule.interview_date &&
                schedule.interview_date !== "N/A" ? (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    <span className="text-gray-700 font-medium">
                      {schedule.interview_date}
                    </span>
                  </div>
                ) : schedule.interview_status?.toLowerCase() !== "pending" ? (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-500">Date not scheduled</span>
                  </div>
                ) : null}

                {/* Time */}
                {schedule.interview_status?.toLowerCase() !== "pending" &&
                schedule.time_slot &&
                schedule.time_slot !== "N/A" ? (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-gray-600 flex-shrink-0" />
                    <span className="text-gray-700 font-medium">
                      {schedule.time_slot}
                    </span>
                  </div>
                ) : schedule.interview_status?.toLowerCase() !== "pending" ? (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-500">Time not scheduled</span>
                  </div>
                ) : null}

                {/* Join Meeting Button - Show if scheduled/rescheduled with URL */}
                {schedule.meeting_URL &&
                  (schedule.interview_status?.toLowerCase() === "scheduled" ||
                    schedule.interview_status?.toLowerCase() ===
                      "rescheduled") && (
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

                {/* Interviewers - Show after join button if scheduled or rescheduled */}
                {(schedule.interview_status?.toLowerCase() === "scheduled" ||
                  schedule.interview_status?.toLowerCase() ===
                    "rescheduled") && (
                  <div className="pt-2 border-t border-gray-300">
                    <p className="text-xs text-gray-600 mb-2 font-semibold">
                      Interviewers
                    </p>
                    {schedule.interviewers &&
                    schedule.interviewers.length > 0 ? (
                      <div className="flex items-start gap-2">
                        <Users className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-gray-700">
                          {schedule.interviewers.join(", ")}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <Users className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-gray-700">
                          {schedule.interviewers &&
                          schedule.interviewers.length === 0
                            ? "No interviewers assigned"
                            : "Loading interviewers..."}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Feedback Status - Show if completed */}
                {schedule.interview_status?.toLowerCase() === "completed" && (
                  <div className="pt-2 border-t border-gray-300">
                    <p className="text-xs text-gray-600 mb-1 font-semibold">
                      Feedback Status
                    </p>
                    <p className="text-sm font-medium text-gray-800">
                      {schedule.feedbackStatus || "Pending"}
                    </p>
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
