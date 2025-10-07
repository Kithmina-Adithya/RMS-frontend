import { authService } from "../../services/auth";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

type JobProfile = {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  department_name: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  is_approved: boolean;
  is_active: boolean;
  status?: string;
  created_at: string;
  updated_at: string;
};

const ApproveRejectJobProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "reject">("approve");
  const [rejectionReason, setRejectionReason] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasApproveReject = allowedFeatureIds.includes("JP008");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/job-profiles/${id}`);
        if (response.data.success) {
          setJob(response.data.data);
        } else {
          console.error("Failed to fetch job profile:", response.data.message);
        }
      } catch (error) {
        console.error("API Error:", error);
      }
    };

    if (id) fetchJob();
  }, [id]);

  if (!job) {
    return <div className="p-6">Job profile not found.</div>;
  }

  const handleApproveClick = () => {
    setActionType("approve");
    setShowModal(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleRejectClick = () => {
    setActionType("reject");
    setShowModal(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setRejectionReason("");
  };

  const handleConfirmAction = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const token = localStorage.getItem("authToken");
      if (!token) {
        setErrorMessage("User not authenticated.");
        setLoading(false);
        return;
      }

      const loggedUserString = localStorage.getItem("user");
      if (!loggedUserString) {
        setErrorMessage("User not found.");
        setLoading(false);
        return;
      }

      const loggedUser = JSON.parse(loggedUserString);
      const performedByUserId = loggedUser.id;

      let payload: any = {
        job_profile_id: job.job_profile_id,
        performedByUserId: performedByUserId
      };
      let endpoint = "";

      if (actionType === "approve") {
        endpoint = `/job-profiles/approve/${job.job_profile_id}`;
      } else {
        if (!rejectionReason.trim()) {
          setErrorMessage("Rejection reason is required.");
          setLoading(false);
          return;
        }
        endpoint = `/job-profiles/reject/${job.job_profile_id}`;
        payload.rejection_reason = rejectionReason;
      }

      const response = await api.put(endpoint, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("API Response:", response.data);

      if (response.data.success) {
        // Update local state based on API response
        setJob({
          ...job,
          is_approved: actionType === "approve",
          is_active: actionType === "approve" ? true : job.is_active,
          status: response.data.data.status || (actionType === "approve" ? "Active" : job.status),
        });

        setShowModal(false);
        setRejectionReason("");

        // Show success message
        setSuccessMessage(
          response.data.message || 
          (actionType === "approve"
            ? "Job Profile successfully approved."
            : "Job Profile rejected successfully.")
        );

        // Auto-hide success message after 3 seconds
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(response.data.message || `Failed to ${actionType} job profile.`);
        setTimeout(() => setErrorMessage(""), 3000);
      }
    } catch (error: any) {
      console.error("Error updating job profile status:", error);
      setErrorMessage(
        error.response?.data?.message ||
          `Failed to ${actionType} job profile. Please try again.`
      );
      setTimeout(() => setErrorMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Success Notification */}
      {successMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
            style={{ animation: "slideInOut 3s forwards" }}
          >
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
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div
          className="fixed top-0 left-0 right-0 z-50"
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
                {errorMessage}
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

      {hasApproveReject && !job.is_approved && (
        <div className="flex gap-4">
          <button
            onClick={handleApproveClick}
            className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow-lg transition-all"
            disabled={loading}
          >
            Approve
          </button>

          <button
            onClick={handleRejectClick}
            className="flex items-center gap-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-lg transition-all"
            disabled={loading}
          >
            Reject
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-yellow-500 text-2xl font-semibold">
                    !
                  </span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  Are you sure?
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {actionType === "approve"
                    ? "Are you sure you want to approve this job profile? It will become an active job profile for your department."
                    : "Are you sure you want to reject this job profile? Please enter the reason below."}
                </p>

                {actionType === "reject" && (
                  <textarea
                    className="w-full border rounded-md p-2 text-sm"
                    placeholder="Enter rejection reason..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={4}
                  />
                )}
              </div>

              <div className="flex gap-3 w-full">
                <button
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  onClick={handleCloseModal}
                  disabled={loading}
                >
                  No
                </button>
                <button
                  className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition ${
                    actionType === "reject"
                      ? "bg-red-500 hover:bg-red-600"
                      : "bg-blue-500 hover:bg-blue-600"
                  } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                  onClick={handleConfirmAction}
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Yes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApproveRejectJobProfile;