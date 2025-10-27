import React from "react";

interface FeedbackScores {
  basic_qualifications_feedback: number;
  additional_qualifications_feedback: number;
  additional_experience_feedback: number;
  achievements_feedback: number;
  performance_feedback: number;
}

interface InterviewUserDetails {
  interviewer_id: number;
  interviewer_name: string;
  interviewer_email: string;
  interview_user_comments: string | null;
  feedback_status: string;
  feedback_scores?: FeedbackScores;
}

interface InterviewDetail {
  interview_id: number;
  interview_status: string;
  interview_process_name: string;
  interview_date: string | null;
  meeting_link: string | null;
  time_slot: string | null;
  interview_user_details: InterviewUserDetails[];
}

interface FeedbackCardProps {
  interviewDetails: InterviewDetail[];
  mainStatus: string;
}

const FeedbackCard: React.FC<FeedbackCardProps> = ({
  interviewDetails,
  mainStatus,
}) => {
  // Only show feedback card if status is one of these
  const shouldShowFeedback = [
    "Interview_done",
    "Approved",
    "Recruited",
    "Not_Approved",
  ].includes(mainStatus);

  if (!shouldShowFeedback) {
    return null;
  }

  // Filter only completed interviews
  const completedInterviews = interviewDetails.filter(
    (interview) => interview.interview_status === "Done"
  );

  const feedbackScoreConfig = [
    {
      key: "basic_qualifications_feedback",
      label: "Basic Qualifications",
      max: 20,
    },
    {
      key: "additional_qualifications_feedback",
      label: "Additional Qualifications",
      max: 15,
    },
    {
      key: "additional_experience_feedback",
      label: "Additional Experience",
      max: 20,
    },
    {
      key: "achievements_feedback",
      label: "Achievements",
      max: 20,
    },
    {
      key: "performance_feedback",
      label: "Performance",
      max: 25,
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
      <h2 className="text-lg sm:text-xl font-bold text-gray-800 p-4 border-b border-gray-200">
        Interview Feedback
      </h2>

      <div className="p-4">
        {completedInterviews.length > 0 ? (
          <div className="space-y-4">
            {completedInterviews.map((interview) => (
              <div key={interview.interview_id}>
                {/* Interview Process Header */}
                <div className="bg-gradient-to-r from-blue-50 to-gray-50 rounded-t-lg border border-blue-200 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800 text-base">
                      {interview.interview_process_name}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Done
                    </span>
                  </div>
                  {interview.interview_date && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span>{interview.interview_date}</span>
                      {interview.time_slot && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{interview.time_slot}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Feedback from each interviewer */}
                {interview.interview_user_details &&
                  interview.interview_user_details.length > 0 && (
                    <div className="border-l border-r border-b border-gray-200 rounded-b-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
                      {interview.interview_user_details.map(
                        (interviewer, idx) => (
                          <div key={idx} className="space-y-3">
                            {/* Interviewer Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                  <svg
                                    className="w-5 h-5 text-blue-600"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800 text-sm">
                                    {interviewer.interviewer_name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {interviewer.interviewer_email}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Feedback Scores */}
                            {interviewer.feedback_scores && (
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <h4 className="font-semibold text-gray-800 mb-3 text-sm flex items-center gap-2">
                                  <svg
                                    className="w-4 h-4 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                    />
                                  </svg>
                                  Feedback Scores
                                </h4>
                                <div className="space-y-2">
                                  {feedbackScoreConfig.map((score) => {
                                    const value =
                                      (interviewer.feedback_scores?.[
                                        score.key as keyof FeedbackScores
                                      ] ?? 0) as number;
                                    const percentage = (value / score.max) * 100;

                                    return (
                                      <div key={score.key} className="space-y-1">
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium text-gray-700">
                                            {score.label}
                                          </span>
                                          <span className="text-xs font-semibold text-blue-600">
                                            {value}/{score.max}
                                          </span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                          <div
                                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-1.5 rounded-full transition-all duration-500"
                                            style={{
                                              width: `${percentage}%`,
                                            }}
                                          ></div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                  <div className="pt-2 mt-2 border-t border-blue-300">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm font-bold text-gray-800">
                                        Total Score
                                      </span>
                                      <span className="text-sm font-bold text-blue-700">
                                        {Object.values(
                                          interviewer.feedback_scores
                                        ).reduce((sum, val) => sum + val, 0)}
                                        /100
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Feedback Comments */}
                            {interviewer.interview_user_comments ? (
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <h4 className="font-semibold text-gray-800 mb-2 text-sm flex items-center gap-2">
                                  <svg
                                    className="w-4 h-4 text-gray-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                                    />
                                  </svg>
                                  Feedback Comments
                                </h4>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {interviewer.interview_user_comments}
                                </p>
                              </div>
                            ) : (
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 text-center">
                                <p className="text-sm text-gray-500 italic">
                                  No feedback comments provided yet
                                </p>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <svg
              className="w-16 h-16 text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-500 text-sm">
              No interview feedback available
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackCard;