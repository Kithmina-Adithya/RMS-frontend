import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { authService } from "../../services/auth";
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

const JobProfileDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [loading, setLoading] = useState(true);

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
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchJob();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading job profile...</div>;
  }

  if (!job) {
    return <div className="p-6">Job profile not found.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{job.job_title}</h1>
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

      {/* Details Card */}
      <div className="bg-white rounded-xl shadow p-6 space-y-6">
        {/* Info Badges */}
      <div className="flex flex-wrap gap-3 mb-6">
        <span className="px-4 py-2 bg-blue-100 text-blue-800 text-sm font-medium rounded-lg">
          {job.job_title}
        </span>
        <span className="px-4 py-2 bg-green-100 text-green-800 text-sm font-medium rounded-lg">
          {job.department_name}
        </span>
        <span className="px-4 py-2 bg-purple-100 text-purple-800 text-sm font-medium rounded-lg">
          {job.is_active ? "Active" : "Inactive"}
        </span>
        <span className="px-4 py-2 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-lg">
          Created: {new Date(job.created_at).toLocaleDateString()}
        </span>
      </div>

        {/* Description */}
        <section>
          <h2 className="font-semibold mb-1">Job Description:</h2>
          <p className="text-gray-700">
            We are looking for a skilled {job.job_title} to contribute to our IT
            operations and help maintain reliable, secure, and efficient
            systems.
          </p>
        </section>

        {/* Responsibilities */}
        {job.skills && (
          <section>
            <h2 className="font-semibold mb-1">Responsibilities:</h2>
            <ul className="list-disc ml-6 text-gray-700">
              {job.skills.split(",").map((item, idx) => (
                <li key={idx}>{item.trim()}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Requirements */}
        {job.knowledge && (
          <section>
            <h2 className="font-semibold mb-1">Requirements:</h2>
            <ul className="list-disc ml-6 text-gray-700">
              {job.knowledge.split(",").map((item, idx) => (
                <li key={idx}>{item.trim()}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Preferred Qualifications */}
        {job.experience && (
          <section>
            <h2 className="font-semibold mb-1">Preferred Qualifications:</h2>
            <ul className="list-disc ml-6 text-gray-700">
              {job.experience.split(",").map((item, idx) => (
                <li key={idx}>{item.trim()}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default JobProfileDetail;
