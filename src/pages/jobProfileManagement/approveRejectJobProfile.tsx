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

  const handleApprove = async () => {
    try {
      // Add your approve API call here
      console.log("Approving job profile...");
    } catch (error) {
      console.error("Error approving job profile:", error);
    }
  };

  const handleReject = async () => {
    try {
      // Add your reject API call here
      console.log("Rejecting job profile...");
    } catch (error) {
      console.error("Error rejecting job profile:", error);
    }
  };

  if (!job) {
    return <div className="p-6">Job profile not found.</div>;
  }

  return (
    <div>
      {hasApproveReject && (
        <div className="flex gap-4">
          {!job.is_approved && (
            <>
              {/* Approve Button */}
              <button 
                onClick={handleApprove}
                className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-center w-4 h-4 bg-blue-500 rounded-full border-2 border-white ">
                  <svg 
                    className="w-2 h-2 text-white" 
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
                <span>Approve</span>
              </button>

              {/* Reject Button */}
              <button 
                onClick={handleReject}
                className="flex items-center gap-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-center w-4 h-4 bg-red-500 rounded-full border-2 border-white">
                  <svg 
                    className="w-2 h-2 text-white" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
                <span>Reject</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ApproveRejectJobProfile;