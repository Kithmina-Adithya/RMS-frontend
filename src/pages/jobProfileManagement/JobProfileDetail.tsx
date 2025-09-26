import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import ApproveRejectJobProfile from "./approveRejectJobProfile";
import ActivateDeactivateJobProfile from "./activateDeactivateJobProfile";
import DeleteJobProfile from "./deleteJobProfile"
import EditJobProfile from "./editJobProfile";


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

const JobProfileDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);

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

  const isPending = !job.is_approved;
  const isActive = job.is_approved && job.is_active;
  const isInactive = job.is_approved && !job.is_active;

  return (
    <div className="p-6">
      {/* Header with Actions */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{job.job_title}</h1>
        <div className="flex items-center space-x-3">
          {/* Show activate/deactivate buttons for active or inactive approved profiles */}
          {(isActive || isInactive) && <ActivateDeactivateJobProfile />}
          
          {/* Show approve/reject buttons for pending profiles */}
          {isPending && <ApproveRejectJobProfile />}

          {/* Show delete button only for pending profiles */}
          {isPending && <DeleteJobProfile/>}

          {/* Show edit button for active profiles or pending profiles */}
          {(isActive || isPending) && <EditJobProfile/>}

        </div>
      </div>

      {/* Job Details Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <p>
          <span className="font-semibold">Department:</span>{" "}
          {job.department_name}
        </p>
        <p>
          <span className="font-semibold">Skills:</span>{" "}
          {job.skills || "N/A"}
        </p>
        <p>
          <span className="font-semibold">Knowledge:</span>{" "}
          {job.knowledge || "N/A"}
        </p>
        <p>
          <span className="font-semibold">Experience:</span>{" "}
          {job.experience || "N/A"}
        </p>
        <p>
          <span className="font-semibold">Status:</span>{" "}
          {isPending ? "Pending" : isActive ? "Active" : "Inactive"}
        </p>
      </div>
    </div>
  );
};

export default JobProfileDetails;