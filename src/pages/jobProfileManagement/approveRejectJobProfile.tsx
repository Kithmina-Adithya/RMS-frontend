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
  };

  const handleRejectClick = () => {
    setActionType("reject");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setRejectionReason("");
  };

  const handleConfirmAction = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("authToken");
      if (!token) {
        alert("User not authenticated.");
        return;
      }

      const loggedUserString = localStorage.getItem("user");
      if (!loggedUserString) {
        alert("User not found.");
        return;
      }
      const loggedUser = JSON.parse(loggedUserString);
      const performedByUserId = loggedUser.id;

      let payload: any = { performedByUserId };

      if (actionType === "approve") {
        payload.is_approved = true;
        payload.is_active = true;
      } else {
        if (!rejectionReason.trim()) {
          alert("Rejection reason is required.");
          setLoading(false);
          return;
        }
        payload.is_approved = false;
        payload.rejection_reason = rejectionReason;
      }

      const response = await api.patch(
        `/job-profiles/${job.job_profile_id}/approval`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);

      // Update local state
      setJob({
        ...job,
        is_approved: actionType === "approve",
        is_active: actionType === "approve" ? true : job.is_active,
      });

      setShowModal(false);

      alert(
        actionType === "approve"
          ? "Job Profile successfully approved."
          : "Job Profile rejected successfully."
      );
    } catch (error: any) {
      console.error("Error updating job profile status:", error);
      alert(
        error.response?.data?.message ||
          `Failed to ${actionType} job profile. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {hasApproveReject && !job.is_approved && (
        <div className="flex gap-4">
          <button
            onClick={handleApproveClick}
            className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow-lg transition-all"
          >
            Approve
          </button>

          <button
            onClick={handleRejectClick}
            className="flex items-center gap-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-lg transition-all"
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
                  }`}
                  onClick={handleConfirmAction}
                  disabled={loading}
                >
                  {loading ? "Yes..." : "Yes"}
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
