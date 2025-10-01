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

const ActivateDeactivateJobProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState<"activate" | "deactivate">(
    "activate"
  );

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const hasDeactivateJobProfile = allowedFeatureIds.includes("JP009");
  const hasActivateJobProfile = allowedFeatureIds.includes("JP010");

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
    return null;
  }

  const isActive = job.is_active;

  const handleActivateClick = () => {
    setActionType("activate");
    setShowModal(true);
  };

  const handleDeactivateClick = () => {
    setActionType("deactivate");
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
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

      const is_active = actionType === "activate";

      const response = await api.patch(
        `/job-profiles/${job.job_profile_id}/status`,
        {
          is_active,
          performedByUserId,
        },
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
        is_active: is_active,
      });

      setShowModal(false);

      // Optional: Show success message
      alert(`Job profile ${actionType}d successfully!`);
    } catch (error: any) {
      console.error(
        "Error updating job profile status:",
        error.response?.data || error.message
      );
      alert(
        error.response?.data?.message ||
          `Failed to ${actionType} job profile. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="space-x-3">
        {!isActive && hasActivateJobProfile && (
          <button
            onClick={handleActivateClick}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Activate
          </button>
        )}

        {isActive && hasDeactivateJobProfile && (
          <button
            onClick={handleDeactivateClick}
            className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition"
          >
            Deactivate
          </button>
        )}
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-blue-100/50 z-50">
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
                <p className="text-gray-600 text-sm mb-6">
                  {actionType === "deactivate"
                    ? "Are you sure you want to deactivate this job profile? It will become a deactivated job profile for your department."
                    : "Are you sure you want to activate this job profile? It will become an active job profile for your department."}
                </p>
                
              </div>
              <div className="flex gap-3 w-full">
                  <button
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    onClick={handleCloseModal}
                    disabled={loading}
                  >
                    No
                  </button>
                  <button
                    className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                      actionType === "deactivate"
                        ? "bg-red-500 hover:bg-red-600"
                        : "bg-blue-500 hover:bg-blue-600"
                    }`}
                    onClick={handleConfirmAction}
                    disabled={loading}
                  >
                    {loading ? "Saving..." : "Yes"}
                  </button>
                </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ActivateDeactivateJobProfile;
