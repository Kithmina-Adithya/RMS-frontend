import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "react-router-dom";
import {
  Mail,
  Phone,
  Briefcase,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";

interface Candidate {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  candidate_email: string;
  candidate_phone_number: string;
  application_status: string;
  selector_details?: string | null;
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

interface PipelineStep {
  name: string;
  status: string;
  person: string | null;
}

export default function CandidateView() {
  const location = useLocation();
  const { vacancyId } = useParams<{
    vacancyId?: string;
    applicationId?: string;
  }>();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [jobProfile, setJobProfile] = useState<JobProfile | null>(null);
  const [, setLoading] = useState(false);
  const [jobProfileLoading, setJobProfileLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  const currentUser = authService.getCurrentUser();

  // Pipeline steps configuration
  const pipelineSteps: PipelineStep[] = [
    {
      name: "Pending",
      status: "done",
      person: candidate?.selector_details || "Unassigned",
    },
    {
      name: "Shortlisted",
      status: candidate?.application_status === "Selected" ? "done" : "pending",
      person: candidate?.selector_details || null,
    },
    { name: "Interview Processing", status: "pending", person: null },
    { name: "Interview Done", status: "pending", person: null },
    { name: "Approved", status: "pending", person: null },
    {
      name: "Recruited/Rejected",
      status: candidate?.application_status === "Rejected" ? "done" : "pending",
      person: null,
    },
  ];

  const getStepColor = (status: string): string => {
    if (status === "done") return "bg-green-500";
    if (status === "pending") return "bg-yellow-400";
    return "bg-gray-300";
  };

  const getStatusBadgeColor = (status: string): string => {
    if (status === "done") return "bg-green-100 text-green-800";
    if (status === "pending") return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const scrollToDetails = () => {
    setShowDetails(true);
    setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Get candidate from navigation state
  useEffect(() => {
    const candidateFromState = location.state?.candidate;
    if (candidateFromState) {
      setCandidate(candidateFromState);
      console.log("Candidate loaded from state:", candidateFromState);
    }
  }, [location.state]);

  // Fetch vacancy and then job profile details - DEFINED OUTSIDE useEffect
  const fetchVacancyAndJobProfile = async () => {
    try {
      setJobProfileLoading(true);
      console.log("Fetching vacancy with ID:", vacancyId);

      // Step 1: Fetch vacancy details
      const vacancyResponse = await api.get(`/vacancy/${vacancyId}`);
      console.log("Vacancy API Response:", vacancyResponse.data);

      if (!vacancyResponse.data?.success) {
        console.error("Failed to fetch vacancy details");
        return;
      }

      const vacancyData = vacancyResponse.data.data;
      if (!vacancyData) {
        console.error("Vacancy data is undefined or null");
        return;
      }

      // Try to extract job_profile_id safely
      const jobProfileId =
        vacancyData.job_profile_id ||
        vacancyData.jobProfileId ||
        vacancyData.job_profile?.job_profile_id;

      if (!jobProfileId) {
        console.warn("No job_profile_id found in vacancy data:", vacancyData);
        return;
      }

      console.log("Fetching job profile with ID:", jobProfileId);
      const jobProfileResponse = await api.get(`/job-profiles/${jobProfileId}`);
      console.log("Job profile API Response:", jobProfileResponse.data);

      if (jobProfileResponse.data?.success && jobProfileResponse.data?.data) {
        setJobProfile(jobProfileResponse.data.data);
        console.log(" Job profile loaded:", jobProfileResponse.data.data);
      } else {
        console.error("Failed to load job profile data");
      }
    } catch (error: any) {
      console.error(
        " Error fetching vacancy or job profile:",
        error.message || error
      );
    } finally {
      setJobProfileLoading(false);
    }
  };
  useEffect(() => {
    if (jobProfile) {
      console.log("🔍 Job profile updated in state:", jobProfile);
    }
  }, [jobProfile]);

  // Call the function in useEffect
  useEffect(() => {
    if (vacancyId) {
      fetchVacancyAndJobProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vacancyId]);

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

  const jobTitle = jobProfile?.job_profile_title || "Job Position";

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Candidate Header Card */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-6 shadow-sm mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-6 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-800">
                    {candidate.candidate_name}
                  </h2>
                  
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail size={16} />
                    <span className="text-sm">{candidate.candidate_email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone size={16} />
                    <span className="text-sm">
                      {candidate.candidate_phone_number}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Briefcase size={16} />
                    <span className="text-sm">
                      {jobProfileLoading ? "Loading..." : jobTitle}
                    </span>
                  </div>
                </div>
                {candidate.AI_score !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">
                      AI Score:
                    </span>
                    <span className="text-xl font-bold text-cyan-600">
                      {candidate.AI_score}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Centered Chevron Down Button */}
            <div className="flex justify-center mb-8">
              <button
                onClick={scrollToDetails}
                className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronDown size={24} className="animate-bounce" />
              </button>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8 bg-white rounded-lg shadow-sm">
              {pipelineSteps.map((step, index) => (
                <div key={step.name} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-16 h-16 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center shadow-md`}
                    >
                      <span className="text-white font-bold text-2xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-3 text-center max-w-[100px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-12 h-1 bg-gray-300 mx-2"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4">
              {pipelineSteps
                .filter(
                  (step) =>
                    step.status === "done" || step.name === "Shortlisted"
                )
                .map((step) => (
                  <div
                    key={step.name}
                    className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-2 text-lg">
                          {step.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {step.status === "done"
                            ? `Completed by ${step.person || "System"}`
                            : `Pending - Assigned to ${
                                step.person || "Unassigned"
                              }`}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(
                          step.status
                        )}`}
                      >
                        {step.status === "done" ? "Completed" : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        /* Second View - Candidate Details */
        <div ref={detailsRef} className="min-h-screen p-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {/* Header Card with Actions */}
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
                      {candidate.selector_details}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
              {/* Left Column - Scores */}
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-5 shadow-sm space-y-4">
                  <h3 className="font-semibold text-gray-800 mb-4 text-lg">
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
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-700">
                          {item}
                        </span>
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

                <button className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-3 hover:bg-blue-100 rounded-lg transition-colors w-full justify-center">
                  <Eye size={18} />
                  View AI Score Details
                </button>
              </div>

              {/* Right Column - Profile Image */}
              <div className="flex items-center justify-center">
                <div className="border border-gray-200 w-full h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden shadow-sm">
                  <span className="text-gray-600 text-sm">Profile Image</span>
                </div>
              </div>
            </div>

            {/* Centered Chevron Up Button */}
            <div className="flex justify-center mb-8">
              <button
                onClick={() => setShowDetails(false)}
                className="w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronUp size={24} className="animate-bounce" />
              </button>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8 bg-white rounded-lg shadow-sm">
              {pipelineSteps.map((step, index) => (
                <div key={step.name} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-16 h-16 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center shadow-md`}
                    >
                      <span className="text-white font-bold text-2xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-3 text-center max-w-[100px]">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-12 h-1 bg-gray-300 mx-2"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4 mb-8">
              {pipelineSteps
                .filter(
                  (step) =>
                    step.status === "done" || step.name === "Shortlisted"
                )
                .map((step) => (
                  <div
                    key={step.name}
                    className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-2 text-lg">
                          {step.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {step.status === "done"
                            ? `Completed by ${step.person || "System"}`
                            : `Pending - Assigned to ${
                                step.person || "Unassigned"
                              }`}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusBadgeColor(
                          step.status
                        )}`}
                      >
                        {step.status === "done" ? "Completed" : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            {/* Job Description Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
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
                      .filter((item) => item.content)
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
      )}
    </div>
  );
}
