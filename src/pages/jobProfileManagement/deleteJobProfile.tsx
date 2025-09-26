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

const DeleteJobProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  const hasDeleteJobProfile = allowedFeatureIds.includes("JP006");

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

  const handleDeleteClick = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("authToken");
      if (!token) {
        alert("User not authenticated.");
        return;
      }

      const response = await api.delete(`/job-profiles/${job.job_profile_id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("API Response:", response.data);

      setShowModal(false);

      // Optional: Show success message and redirect
      alert("Job profile deleted successfully!");
      // You might want to navigate back to the list page here
      // navigate('/job-profiles');
    } catch (error: any) {
      console.error(
        "Error deleting job profile:",
        error.response?.data || error.message
      );
      alert(
        error.response?.data?.message ||
          "Failed to delete job profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Show delete button only for pending profiles */}
      {hasDeleteJobProfile && (
        <button
          onClick={handleDeleteClick}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors"
        >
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
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          Delete
        </button>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              {/* Content section with border */}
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
                  Are you sure you want to delete this job profile? This action
                  cannot be undone.
                </p>
                
              </div>

              <div className="flex gap-3 w-full">
                  <button
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    onClick={handleCloseModal}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
                    onClick={handleConfirmDelete}
                    disabled={loading}
                  >
                    {loading ? "Deleting..." : "Delete"}
                  </button>
                </div>

            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default DeleteJobProfile;
