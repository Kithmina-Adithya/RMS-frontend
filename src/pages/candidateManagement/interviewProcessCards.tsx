import React, { useEffect, useState } from "react";
import { Calendar, Users, Briefcase, Clock } from "lucide-react";
import api from "../../services/api";
import { authService } from "../../services/auth";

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
}

interface InterviewProcessCardsProps {
  applicationId: number;
  vacancyId?: string;
  onSchedule?: (processId: string, processName: string) => void;
}

const InterviewProcessCards: React.FC<InterviewProcessCardsProps> = ({
  applicationId,
  vacancyId,
  onSchedule,
}) => {
  const [interviewSchedules, setInterviewSchedules] = useState<
    InterviewSchedule[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchInterviewSchedules();
  }, [applicationId, vacancyId, currentUser?.id]);

  const fetchInterviewSchedules = async () => {
    if (!applicationId || !vacancyId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log(
        "Fetching interview schedules for application:",
        applicationId
      );

      const response = await api.get(`/candidates/schedule/${applicationId}`, {
        params: {
          vacancy_id: vacancyId,
          userId: currentUser?.id,
        },
      });

      console.log("Interview schedules response:", response.data);

      if (response.data?.success && response.data?.data) {
        setInterviewSchedules(response.data.data);
      } else {
        setError("No interview schedules found");
        setInterviewSchedules([]);
      }
    } catch (err: any) {
      console.error("Error fetching interview schedules:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch interview schedules"
      );
      setInterviewSchedules([]);
    } finally {
      setLoading(false);
    }
  };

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
      case "recheduled":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-50 border-yellow-200";
      case "interview_processing":
        return "bg-blue-50 border-blue-200";
      case "completed":
        return "bg-purple-50 border-purple-200";
      case "cancelled":
        return "bg-red-50 border-red-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-green-100 text-green-800";
      case "recheduled":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "interview_processing":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    return (
      status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() ||
      "Pending"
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

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm mb-6">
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
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Interview Schedules
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {interviewSchedules.map((schedule) => (
          <div
            key={schedule.interview_id}
            className={`border rounded-lg p-4 transition-all ${getStatusColor(
              schedule.interview_status
            )}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="text-gray-600 mt-1">
                  {schedule.interview_process_details.length > 0 ? (
                    getIconForProcess(
                      schedule.interview_process_details[0]
                        .interview_process_name
                    )
                  ) : (
                    <Briefcase className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800 mb-2">
                    {schedule.interview_process_details.length > 0
                      ? schedule.interview_process_details[0]
                          .interview_process_name
                      : "Interview"}
                  </h4>

                  <div className="space-y-1">
                    {schedule.interview_date &&
                    schedule.interview_date !== "N/A" ? (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Calendar className="w-3 h-3" />
                        <span>{schedule.interview_date}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-500">
                        Date not scheduled
                      </div>
                    )}

                    {schedule.time_slot && schedule.time_slot !== "N/A" ? (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>{schedule.time_slot}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-500">
                        Time not scheduled
                      </div>
                    )}

                    {schedule.meeting_URL && (
                      <div className="mt-2">
                        <a
                          href={schedule.meeting_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800 underline"
                        >
                          Join Meeting
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(
                    schedule.interview_status
                  )}`}
                >
                  {getStatusText(schedule.interview_status)}
                </span>

                <div className="flex gap-2">
                  {schedule.interview_status?.toLowerCase() === "pending" &&
                    onSchedule && (
                      <button
                        onClick={() =>
                          onSchedule(
                            `process-${schedule.interview_id}`,
                            schedule.interview_process_details[0]
                              ?.interview_process_name || "Interview"
                          )
                        }
                        className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                      >
                        Schedule
                      </button>
                    )}

                  {(schedule.interview_status?.toLowerCase() === "scheduled" || schedule.interview_status?.toLowerCase() === "rescheduled") && (
                      <>
                        {schedule.meeting_URL && (
                          <a
                            href={schedule.meeting_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 transition-colors"
                          >
                            Join
                          </a>
                        )}
                        {onSchedule && (
                          <button
                            onClick={() =>
                              onSchedule(
                                `process-${schedule.interview_id}`,
                                schedule.interview_process_details[0]
                                  ?.interview_process_name || "Interview"
                              )
                            }
                            className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                          >
                            Reschedule
                          </button>
                        )}
                      </>
                    )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InterviewProcessCards;
