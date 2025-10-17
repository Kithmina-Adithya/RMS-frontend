import { useState, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import { Mail, Phone, Briefcase, Eye, CheckCircle, X } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";

interface Candidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
  selector_details?: { selector_name: string }[]; 
  AI_score?: number;
}


interface JobProfile {
  job_profile_id: number;
  job_profile_title: string;
  department_name?: string;
  knowledge?: string;
  skills?: string;
  values?: string;
  experience?: string;
  certifications?: string;
}

export default function CandidateView() {
  const location = useLocation();
  const { vacancyId } = useParams<{ vacancyId?: string }>();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [jobProfile, setJobProfile] = useState<JobProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [jobProfileLoading, setJobProfileLoading] = useState(false);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasShortlistRejectApplication = allowedFeatureIds.includes("CM001");

  // Get candidate from navigation state
  useEffect(() => {
    const candidateFromState = location.state?.candidate;
    if (candidateFromState) {
      setCandidate(candidateFromState);
      console.log("Candidate loaded from state:", candidateFromState);
    }
  }, [location.state]);

  // Fetch vacancy and then job profile details
  useEffect(() => {
    if (vacancyId) {
      fetchVacancyAndJobProfile();
    }
  }, [vacancyId]);

  const fetchVacancyAndJobProfile = async () => {
    try {
      setJobProfileLoading(true);

      // Step 1: Fetch vacancy details
      console.log("Fetching vacancy with ID:", vacancyId);
      const vacancyResponse = await api.get(`/vacancy/${vacancyId}`);

      if (vacancyResponse.data?.success && vacancyResponse.data?.data) {
        const vacancyData = vacancyResponse.data.data;
        console.log("Vacancy data:", vacancyData);

        // Step 2: Extract job_profile_id and fetch job profile details
        if (vacancyData.job_profile_id) {
          const jobProfileResponse = await api.get(
            `/job-profiles/${vacancyData.job_profile_id}`
          );

          if (
            jobProfileResponse.data?.success &&
            jobProfileResponse.data?.data
          ) {
            setJobProfile(jobProfileResponse.data.data);
            console.log("Job profile loaded:", jobProfileResponse.data.data);
          }
        }
      }
    } catch (error: any) {
      console.error("Error fetching vacancy or job profile:", error);
    } finally {
      setJobProfileLoading(false);
    }
  };

  const handleApproveClick = async () => {
    if (!candidate) return;
    try {
      setLoading(true);
      const response = await api.post("/candidates/approve", {
        application_id: candidate.application_id,
        userId: currentUser?.id,
      });

      if (response.data?.success) {
        alert(`Candidate ${candidate.candidate_name} Approved`);
        setCandidate({
          ...candidate,
          application_status: "Approved",
        });
      }
    } catch (error: any) {
      console.error("Error approving candidate:", error);
      alert("Failed to approve candidate");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectClick = async () => {
    if (!candidate) return;
    try {
      setLoading(true);
      const response = await api.post("/candidates/reject", {
        application_id: candidate.application_id,
        userId: currentUser?.id,
      });

      if (response.data?.success) {
        alert(`Candidate ${candidate.candidate_name} Rejected`);
        setCandidate({
          ...candidate,
          application_status: "Rejected",
        });
      }
    } catch (error: any) {
      console.error("Error rejecting candidate:", error);
      alert("Failed to reject candidate");
    } finally {
      setLoading(false);
    }
  };

  if (!candidate) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">No candidate data available</p>
      </div>
    );
  }

  // Get job title from job profile
  const jobTitle = jobProfile?.job_profile_title || "Job Position";

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="min-h-screen p-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          {/* Header Card */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 border border-gray-100 rounded-lg p-6 mb-6 shadow-sm">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
                <div className="flex-1 min-w-max">
                  <h2 className="text-2xl font-bold text-gray-800 mb-3">
                    {candidate.candidate_name}
                  </h2>
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Mail size={16} />
                      <span>{candidate.candidate_email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Phone size={16} />
                      <span>{candidate.candidate_phone_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Briefcase size={16} />
                      <span>{jobProfileLoading ? "Loading..." : jobTitle}</span>
                    </div>
                  </div>
                </div>
                {hasShortlistRejectApplication && (
                  <div className="flex gap-4">
                    <button
                      onClick={handleApproveClick}
                      disabled={loading}
                      className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold rounded-lg shadow-lg transition-all whitespace-nowrap"
                    >
                      <CheckCircle size={16} />
                      Shortlist
                    </button>

                    <button
                      onClick={handleRejectClick}
                      disabled={loading}
                      className="flex items-center gap-3 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-semibold rounded-lg shadow-lg transition-all whitespace-nowrap"
                    >
                      <X size={16} />
                      Reject
                    </button>
                  </div>
                )}
              </div>

              {/* Status and Score Info */}
              <div className="flex items-center gap-8 flex-wrap pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-700">Status:</span>
                  <span className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 font-medium text-sm">
                    {candidate.application_status}
                  </span>
                </div>
                {candidate.AI_score !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">
                      AI Score:
                    </span>
                    <span className="text-2xl font-bold text-cyan-600">
                      {candidate.AI_score}%
                    </span>
                  </div>
                )}
                {candidate.selector_details && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">
                      Assigned to:
                    </span>
                    <span className="text-gray-700">
                      {candidate.selector_details?.length > 0
                      ? candidate.selector_details
                          .map((sel) => sel.selector_name)
                          .join(", ")
                      : "—"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-20">
            {/* Left Column - Scores */}
            <div className="space-y-8">
              {/* Score Cards */}
              <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 shadow-sm space-y-3">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Candidate Scores
                </h3>
                {[
                  "Knowledge",
                  "Skills",
                  "Values",
                  "Experience",
                  "Certifications",
                ].map((item) => (
                  <div key={item} className="space-y-2">
                    <div className="flex items-center justify-between p-3 rounded">
                      <span className="font-medium text-gray-700">{item}</span>
                      <span className="text-cyan-600 font-semibold">0%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `0%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <button className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-3 hover:bg-blue-100 rounded transition-colors w-full justify-center">
                <Eye size={18} />
                View AI Score Details
              </button>
            </div>

            {/* Right Column - Profile Image */}
            <div className="flex items-center justify-center">
              <div className="border border-gray-200 w-full h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden">
                <span className="text-gray-600 text-sm">Profile Image</span>
              </div>
            </div>
          </div>

          {/* Job Description Section */}
          <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 p-6 border-b border-gray-200">
              Job Description - {jobProfileLoading ? "Loading..." : jobTitle}
            </h2>

            <div className="p-6 space-y-6">
              {jobProfileLoading ? (
                <p className="text-gray-600">Loading job details...</p>
              ) : jobProfile ? (
                <>
                  {[
                    { title: "Knowledge", content: jobProfile.knowledge },
                    { title: "Skills", content: jobProfile.skills },
                    { title: "Values", content: jobProfile.values },
                    { title: "Experience", content: jobProfile.experience },
                    {
                      title: "Certifications",
                      content: jobProfile.certifications,
                    },
                  ]
                    .filter((item) => item.content) // Only show sections with content
                    .map((section) => (
                      <div key={section.title}>
                        <h3 className="font-bold text-gray-800 mb-3">
                          {section.title}
                        </h3>
                        <div className="bg-gray-50 rounded-lg border border-blue-200 p-4">
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {section.content}
                          </p>
                        </div>
                      </div>
                    ))}
                </>
              ) : (
                <p className="text-gray-600">
                  No job profile details available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
