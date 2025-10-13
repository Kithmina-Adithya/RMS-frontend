import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";

type JobProfile = {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  department_name: string;
  status?: string;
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

  // ✅ Notifications
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
          setErrorMessage(response.data.message || "Failed to fetch job profile.");
          setShowError(true);
        }
      } catch (error: any) {
        console.error("API Error:", error);
        setErrorMessage(error.response?.data?.message || "Error fetching job profile.");
        setShowError(true);
      }
    };

    if (id) fetchJob();
  }, [id]);

  const handleDeleteClick = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);

      const token = authService.getToken();
      if (!token) {
        setErrorMessage("User not authenticated.");
        setShowError(true);
        return;
      }

      const response = await api.put(
        `/job-profiles/delete/${job?.job_profile_id}`,
        {
          job_profile_id: job?.job_profile_id,
          performedByUserId: currentUser?.id,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setShowModal(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage(response.data.message || "Failed to delete job profile.");
        setShowError(true);
        setTimeout(() => setShowError(false), 3000);
      }
    } catch (error: any) {
      console.error("Error deleting job profile:", error);
      setErrorMessage(error.response?.data?.message || "Failed to delete job profile.");
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  if (!job) return null;

  return (
    <>
      {/* ✅ Success Notification */}
      {showSuccess && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full">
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
            <p className="text-green-800 font-medium text-sm">
              Job profile deleted successfully!
            </p>
          </div>
        </div>
      )}

      {/* ❌ Error Notification */}
      {showError && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full">
            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M9 2a7 7 0 100 14A7 7 0 009 2zM8 5h2v5H8V5zm0 6h2v2H8v-2z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <p className="text-red-800 font-medium text-sm">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Animation */}
      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      {/* ✅ Delete button visible only for Pending jobs */}
      {hasDeleteJobProfile && job.status === "Pending" && (
        <button
          onClick={handleDeleteClick}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-yellow-500 text-2xl font-semibold">!</span>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  Are you sure?
                </h3>
                <p className="text-gray-600 text-sm mb-6">
                  Are you sure you want to delete this job profile?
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
