import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

const FeedbackForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const interviewData = location.state?.interviewData;

  // Extract data from passed interviewData
  const interview_id = interviewData?.interview_id;
  const application_id = interviewData?.application_id;
  const user_id = interviewData?.user_id;
  const candidateName = interviewData?.candidateName || "Unknown Candidate";
  const candidateEmail = interviewData?.candidateEmail || "N/A";
  const processName = interviewData?.processName || "Interview Process";

  const [basicQualifications, setBasicQualifications] = useState(0);
  const [additionalQualifications, setAdditionalQualifications] = useState(0);
  const [additionalExperience, setAdditionalExperience] = useState(0);
  const [achievements, setAchievements] = useState(0);
  const [performance, setPerformance] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [totalMarks, setTotalMarks] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);

  const [showNotification, setShowNotification] = useState(false);
  const [errorNotification, setErrorNotification] = useState<string | null>(null);

  // Fetch full candidate details to get feedback data
  useEffect(() => {
    const fetchFeedbackData = async () => {
      if (!application_id || !user_id || !interview_id) {
        console.log("Missing required IDs");
        setIsLoadingFeedback(false);
        return;
      }

      try {
        setIsLoadingFeedback(true);
        
        console.log("Fetching candidate details for application_id:", application_id);
        
        // Fetch full candidate details
        const response = await api.get(`/candidates/full-details/${application_id}`);
        
        console.log("Full candidate details response:", response.data);

        if (response.data?.success && response.data?.data) {
          const candidateData = response.data.data;
          
          // Find the specific interview by interview_id
          const currentInterview = candidateData.interview_details?.find(
            (interview: any) => interview.interview_id === interview_id
          );

          console.log("Current interview found:", currentInterview);

          if (currentInterview && currentInterview.interview_user_details) {
            // Find the current user's feedback in this interview
            const currentUserFeedback = currentInterview.interview_user_details.find(
              (interviewer: any) => interviewer.interviewer_id === Number(user_id)
            );

            console.log("Current user feedback:", currentUserFeedback);

            if (currentUserFeedback) {
              const feedbackScores = currentUserFeedback.feedback_scores;
              const overallFeedback = currentUserFeedback.interview_user_comments;

              // Check if feedback exists (not all null/0)
              const hasFeedback = feedbackScores && (
                feedbackScores.basic_qualifications_feedback !== null ||
                feedbackScores.additional_qualifications_feedback !== null ||
                feedbackScores.additional_experience_feedback !== null ||
                feedbackScores.achievements_feedback !== null ||
                feedbackScores.performance_feedback !== null ||
                overallFeedback
              );

              if (hasFeedback) {
                console.log("Existing feedback found, pre-populating form");
                setIsEditMode(true);

                // Pre-populate form fields
                setBasicQualifications(feedbackScores.basic_qualifications_feedback || 0);
                setAdditionalQualifications(feedbackScores.additional_qualifications_feedback || 0);
                setAdditionalExperience(feedbackScores.additional_experience_feedback || 0);
                setAchievements(feedbackScores.achievements_feedback || 0);
                setPerformance(feedbackScores.performance_feedback || 0);
                setFeedback(overallFeedback || "");
              } else {
                console.log("No existing feedback found - new feedback mode");
              }
            }
          }
        }
      } catch (err: any) {
        console.error("Error fetching feedback data:", err);
        // Don't show error for missing feedback - it's normal for first-time feedback
        if (err.response?.status !== 404) {
          setError("Failed to load feedback data");
        }
      } finally {
        setIsLoadingFeedback(false);
      }
    };

    fetchFeedbackData();
  }, [application_id, user_id, interview_id]);

  useEffect(() => {
    const total =
      Number(basicQualifications) +
      Number(additionalQualifications) +
      Number(additionalExperience) +
      Number(achievements) +
      Number(performance);
    setTotalMarks(total);
  }, [
    basicQualifications,
    additionalQualifications,
    additionalExperience,
    achievements,
    performance,
  ]);

  const handleNumberInput = (value: string, max: number, setter: Function) => {
    const numValue = Math.min(Number(value) || 0, max);
    setter(numValue);
  };

  const handleSubmit = async () => {
    // Validation
    if (!feedback.trim()) {
      setError("Feedback is required");
      return;
    }

    if (!interview_id || !application_id || !user_id) {
      setError("Missing required information. Please navigate from the interview list.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const requestBody = {
        interview_id: interview_id,
        application_id: application_id,
        user_id: user_id,
        basic_qualifications_feedback: basicQualifications,
        additional_qualifications_feedback: additionalQualifications,
        additional_experience_feedback: additionalExperience,
        achievements_feedback: achievements,
        performance_feedback: performance,
        overall_feedback: feedback,
      };

      console.log("Submitting feedback:", requestBody);

      const response = await api.post(`/interviews/feedback`, requestBody);
      
      const data = response.data;

      console.log("API Response:", data);

      if (response.status < 200 || response.status >= 300) {
        throw new Error(data?.message || `Server error: ${response.status}`);
      }

      if (data && data.success) {
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          navigate(-1);
        }, 3000);
      } else {
        setErrorNotification("Failed to submit feedback!");
        setTimeout(() => setErrorNotification(null), 3000);
      }
    } catch (err: any) {
      console.error("Error submitting feedback:", err);
      const errorMessage = err.response?.data?.message || err.message || "Failed to submit feedback. Please try again.";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  // Show loading state while fetching
  if (isLoadingFeedback) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading feedback form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Success Notification */}
      {showNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-[1000] transition-transform duration-500 ease-out transform"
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
                {isEditMode ? "Feedback updated successfully!" : "Feedback submitted successfully!"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-[1000] transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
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
      
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? "Edit Interview Feedback" : "Interview Feedback Form"}
          </h1>
          {isEditMode && (
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
              Editing Existing Feedback
            </span>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
          {/* Error Alert */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                <button
                  onClick={() => setError("")}
                  className="ml-auto flex-shrink-0 text-red-400 hover:text-red-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Candidate Info */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Candidate Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={candidateName}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={candidateEmail}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interview Process
                </label>
                <input
                  type="text"
                  value={processName}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Marks Section */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Evaluation Marks
            </h2>

            {[
              {
                label: "Basic Qualifications",
                max: 30,
                value: basicQualifications,
                setter: setBasicQualifications,
              },
              {
                label: "Relevant Additional Qualifications",
                max: 15,
                value: additionalQualifications,
                setter: setAdditionalQualifications,
              },
              {
                label: "Relevant Additional Experience",
                max: 15,
                value: additionalExperience,
                setter: setAdditionalExperience,
              },
              {
                label: "Achievements",
                max: 10,
                value: achievements,
                setter: setAchievements,
              },
              {
                label: "Performance at the Interview",
                max: 30,
                value: performance,
                setter: setPerformance,
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4 mb-3">
                <label className="flex-1 text-sm font-medium text-gray-700">
                  {item.label}{" "}
                  <span className="text-gray-500">(Max: {item.max})</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={item.max}
                  value={item.value}
                  onChange={(e) =>
                    handleNumberInput(e.target.value, item.max, item.setter)
                  }
                  disabled={isSubmitting}
                  className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
            ))}

            <div className="flex items-center gap-4 pt-4 border-t">
              <label className="flex-1 text-base font-semibold text-gray-900">
                Total Marks{" "}
                <span className="text-gray-500 font-normal">(Out of 100)</span>
              </label>
              <div className="w-32 px-4 py-2 border-2 border-blue-500 bg-blue-50 rounded-lg text-center">
                <span className="text-lg font-bold text-blue-700">
                  {totalMarks}
                </span>
              </div>
            </div>
          </div>

          {/* Feedback */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Feedback <span className="text-red-500">*</span>
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={6}
              placeholder="Provide detailed feedback about the candidate's performance..."
              disabled={isSubmitting}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>{isEditMode ? "Updating..." : "Submitting..."}</span>
                </>
              ) : (
                <>{isEditMode ? "Update Feedback" : "Submit Feedback"}</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;