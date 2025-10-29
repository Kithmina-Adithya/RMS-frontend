import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Loader2, AlertCircle } from "lucide-react";
import api from "../../../services/api";

// Types
interface FeedbackScores {
  basic_qualifications_feedback: number | null;
  additional_qualifications_feedback: number | null;
  additional_experience_feedback: number | null;
  achievements_feedback: number | null;
  performance_feedback: number | null;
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

const feedbackScoreConfig = [
  { key: "basic_qualifications_feedback", label: "Basic Qualifications", max: 20 },
  { key: "additional_qualifications_feedback", label: "Additional Qualifications", max: 15 },
  { key: "additional_experience_feedback", label: "Additional Experience", max: 20 },
  { key: "achievements_feedback", label: "Achievements", max: 20 },
  { key: "performance_feedback", label: "Performance", max: 25 },
];

const ViewFeedback: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const [interviewDetails, setInterviewDetails] = useState<InterviewDetail[]>([]);
  const [mainStatus, setMainStatus] = useState<string>("");
  const [candidateName, setCandidateName] = useState<string>("");
  const [jobProfileTitle, setJobProfileTitle] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!applicationId) {
      setError("Application ID is missing.");
      setLoading(false);
      return;
    }

    const fetchFeedbackDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get(`/candidates/full-details/${applicationId}`);
        const data = response.data.data;

        if (response.data.success && data) {
          const mappedDetails: InterviewDetail[] = (data.interview_details || []).map((interview: any) => ({
            interview_id: interview.interview_id,
            interview_status: interview.interview_status,
            interview_process_name: interview.interview_process_name,
            interview_date: interview.interview_date || null,
            meeting_link: interview.meeting_link || null,
            time_slot: interview.time_slot || null,
            interview_user_details: (interview.interview_user_details || []).map((user: any) => ({
              interviewer_id: user.interviewer_id,
              interviewer_name: user.interviewer_name,
              interviewer_email: user.interviewer_email,
              interview_user_comments: user.interview_user_comments || null,
              feedback_status: user.feedback_status || "pending",
              feedback_scores: user.feedback_scores
                ? {
                    basic_qualifications_feedback: user.feedback_scores.basic_qualifications_feedback ?? null,
                    additional_qualifications_feedback: user.feedback_scores.additional_qualifications_feedback ?? null,
                    additional_experience_feedback: user.feedback_scores.additional_experience_feedback ?? null,
                    achievements_feedback: user.feedback_scores.achievements_feedback ?? null,
                    performance_feedback: user.feedback_scores.performance_feedback ?? null,
                  }
                : undefined,
            })),
          }));

          setInterviewDetails(mappedDetails);
          setMainStatus(data.main_status || "");
          setCandidateName(data.candidate_name || "Unknown Candidate");
          setJobProfileTitle(data.job_description_details?.job_profile_title || "Unknown Role");
        } else {
          setError("No feedback details found for this candidate.");
        }
      } catch (err: any) {
        console.error(err);
        setError("Failed to load interview feedback. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbackDetails();
  }, [applicationId]);

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">
          {candidateName ? `${candidateName}'s Feedback Summary` : "Feedback Summary"}
        </h1>
        <p className="text-gray-600 text-sm sm:text-base">
          Position: <span className="font-semibold">{jobProfileTitle}</span>
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-blue-500 w-10 h-10 mb-3" />
            <p className="text-gray-600">Loading interview feedback...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        ) : interviewDetails.length > 0 ? (
          <div className="space-y-6">
            {interviewDetails.map((interview) => (
              <div key={interview.interview_id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="font-semibold text-lg">{interview.interview_process_name}</h2>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      interview.interview_status === "Done"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {interview.interview_status}
                  </span>
                </div>
                {interview.interview_date && (
                  <p className="text-sm text-gray-600 mb-3">
                    {interview.interview_date} {interview.time_slot && `• ${interview.time_slot}`}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {interview.interview_user_details.map((user) => {
                    const totalScore =
                      user.feedback_scores
                        ? Object.values(user.feedback_scores).reduce((sum, val) => sum + (val || 0), 0)
                        : 0;
                    return (
                      <div key={user.interviewer_id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <p className="font-medium text-gray-800">{user.interviewer_name}</p>
                        <p className="text-xs text-gray-500 mb-2">{user.interviewer_email}</p>

                        {user.feedback_scores ? (
                          <div className="space-y-2 mb-2">
                            {feedbackScoreConfig.map((score) => {
                              const value = user.feedback_scores?.[score.key as keyof FeedbackScores] || 0;
                              const percentage = (value / score.max) * 100;
                              return (
                                <div key={score.key}>
                                  <div className="flex justify-between text-xs font-medium text-gray-700">
                                    <span>{score.label}</span>
                                    <span className="text-blue-600">{value}/{score.max}</span>
                                  </div>
                                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                    <div
                                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-1.5 rounded-full transition-all duration-500"
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                            <div className="flex justify-between text-sm font-bold mt-2 border-t border-blue-300 pt-1">
                              <span>Total Score</span>
                              <span className="text-blue-700">{totalScore}/100</span>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 italic mb-2">No feedback scores provided</p>
                        )}

                        {user.interview_user_comments ? (
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{user.interview_user_comments}</p>
                        ) : (
                          <p className="text-sm text-gray-500 italic">No feedback comments</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <AlertCircle className="w-10 h-10 text-gray-400 mb-3" />
            <p className="text-gray-600">No interview feedback available.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewFeedback;
