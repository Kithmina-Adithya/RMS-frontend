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

  if (!job) {
    return <div className="p-6">Job profile not found.</div>;
  }

  return (
    <div>
      {hasApproveReject && (
        <div className="space-x-3">
          {!job.is_approved && (
            <>
              <button className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition">
                Approve
              </button>
              <button className="px-4 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition">
                Reject
              </button>
            </>
          )}
        </div>
      )}
    </div>




  );
};

export default ApproveRejectJobProfile;
