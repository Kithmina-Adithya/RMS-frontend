import React, { useState } from "react";
import api from "../../services/api";

type JobProfile = {
  id: number;
  title: string;
  department: string;
  status: "Active" | "Deactive";
};

interface ActivateDeactivateJobProfileProps {
  jobProfileId: number;
  jobProfiles: JobProfile[];
  onClose: () => void;
  onJobProfileStatusUpdate: (
    jobProfileId: number,
    newStatus: "Active" | "Deactive"
  ) => void;
}

const ActivateDeactivateJobProfile: React.FC<
  ActivateDeactivateJobProfileProps
> = ({ jobProfileId, jobProfiles, onClose, onJobProfileStatusUpdate }) => {
  const [loading, setLoading] = useState(false);
  const jobProfile = jobProfiles.find((jp) => jp.id === jobProfileId);
  if (!jobProfile) return null;

  const isDeactivating = jobProfile.status === "Active";

  const handleUpdateStatus = async () => {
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

      const newStatus = isDeactivating ? "Deactive" : "Active";
      const is_active = newStatus === "Active";

      const response = await api.patch(
        `/job-profiles/${jobProfile.id}/status`,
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

      // Update parent state
      onJobProfileStatusUpdate(jobProfile.id, newStatus);

      onClose();
    } catch (error: any) {
      console.error(
        "Error updating job profile status:",
        error.response?.data || error.message
      );
      alert(
        error.response?.data?.message ||
          "Failed to update job profile status. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
            <span className="text-yellow-500 text-2xl font-semibold">!</span>
          </div>
          <h3 className="text-lg font-semibold mb-2 text-gray-900">
            Are you sure?
          </h3>
          <p className="text-gray-600 text-sm mb-6">
            {isDeactivating
              ? "Are you sure you want to deactivate this job profile? It will not be available for creating new vacancies."
              : "Are you sure you want to activate this job profile? It will become available for creating new vacancies."}
          </p>
          <div className="flex gap-3 w-full">
            <button
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={onClose}
              disabled={loading}
            >
              No
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                isDeactivating
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
              onClick={handleUpdateStatus}
              disabled={loading}
            >
              {loading ? "Saving..." : "Yes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivateDeactivateJobProfile;
