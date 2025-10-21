import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Mail, Phone, Briefcase, Eye, CheckCircle, X } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";

interface CandidateDetailsResponse {
  application_id: number;
  job_profile_id: number;
  job_profile_title: string;
  vacancy_id: number;
  candidate_id: number;
  name: string;
  email: string;
  phone_number: string;
  selector_id: number;
  selector_name: string;
  skills_score: number | null;
  values_score: number | null;
  knowledge_score: number | null;
  experience_score: number | null;
  certifications_score: number | null;
  AI_report_link: string | null;
  CV_PDF_link: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  job_profile_details: {
    job_profile_id: number;
    skills: string;
    values: string;
    knowledge: string;
    experience: string;
    certifications: string;
  };
}

export default function CandidateView() {
  const { vacancyId, applicationId } = useParams<{
    vacancyId: string;
    applicationId: string;
  }>();
  const [candidateData, setCandidateData] =
    useState<CandidateDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUser = authService.getCurrentUser();
  

  const navigate = useNavigate();

  // Fetch candidate details
  useEffect(() => {
    console.log("Params received:", { vacancyId, applicationId });

    if (applicationId && vacancyId) {
      fetchCandidateDetails();
    } else {
      setError(
        `Missing parameters - vacancyId: ${vacancyId}, applicationId: ${applicationId}`
      );
      setLoading(false);
    }
  }, [applicationId, vacancyId]);

  const fetchCandidateDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/candidates/details/${applicationId}`, {
        params: {
          vacancy_id: vacancyId,
          userId: currentUser?.id,
        },
      });

      if (response.data?.success && response.data?.data) {
        setCandidateData(response.data.data);
        console.log("Candidate details loaded:", response.data.data);
      } else {
        setError("Failed to load candidate details");
      }
    } catch (error: any) {
      console.error("Error fetching candidate details:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch candidate details";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClick = async () => {
    if (!candidateData) return;
    try {
      setActionLoading(true);
      const response = await api.put(
        `/candidates/shortlisted/${candidateData.application_id}`,
        {
          userId: currentUser?.id,
        }
        
      );

      if (response.data?.success) {
        alert(`Candidate ${candidateData.name} Shortlisted`);
        setCandidateData({
          ...candidateData,
          status: "Selected",
        });
      }
      navigate(
        `/candidates/candidatesDetails/${candidateData.vacancy_id}`,
        { replace: true }
      );
    } catch (error: any) {
      console.error("Error Shortlisting candidate:", error);
      alert("Failed to Shortlist candidate");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectClick = async () => {
    if (!candidateData) return;
    try {
      setActionLoading(true);
      const response = await api.put(
        `/candidates/notshortlisted/${candidateData.application_id}`,
        {
          userId: currentUser?.id,
        }
      );

      if (response.data?.success) {
        alert(`Candidate ${candidateData.name} Rejected`);
        setCandidateData({
          ...candidateData,
          status: "Rejected",
        });
      }
    } catch (error: any) {
      console.error("Error rejecting candidate:", error);
      alert("Failed to reject candidate");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading candidate details...</p>
      </div>
    );
  }

  

  if (!candidateData) {
    return (
      <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">No candidate data available</p>
      </div>
    );
  }

  const scores = {
    knowledge: candidateData.knowledge_score || 0,
    skills: candidateData.skills_score || 0,
    values: candidateData.values_score || 0,
    experience: candidateData.experience_score || 0,
    certifications: candidateData.certifications_score || 0,
  };

  const jobDetails = candidateData.job_profile_details;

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
                    {candidateData.name}
                  </h2>
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Mail size={16} />
                      <span>{candidateData.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Phone size={16} />
                      <span>{candidateData.phone_number}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Briefcase size={16} />
                      <span>{candidateData.job_profile_title}</span>
                    </div>
                  </div>
                </div>
                {
                  candidateData.status === "Pending" &&
                  currentUser?.id === candidateData.selector_id && (
                    <div className="flex gap-4">
                      <button
                        onClick={handleApproveClick}
                        className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold rounded-lg shadow-lg transition-all whitespace-nowrap"
                      >
                        <CheckCircle size={16} />
                        Shortlist
                      </button>

                      <button
                        onClick={handleRejectClick}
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
                    {candidateData.status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-700">Selector:</span>
                  <span className="text-gray-700">
                    {candidateData.selector_name}
                  </span>
                </div>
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
                  { key: "knowledge", label: "Knowledge" },
                  { key: "skills", label: "Skills" },
                  { key: "values", label: "Values" },
                  { key: "experience", label: "Experience" },
                  { key: "certifications", label: "Certifications" },
                ].map((item) => (
                  <div key={item.key} className="space-y-2">
                    <div className="flex items-center justify-between p-3 rounded">
                      <span className="font-medium text-gray-700">
                        {item.label}
                      </span>
                      <span className="text-cyan-600 font-semibold">
                        {scores[item.key as keyof typeof scores]}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${scores[item.key as keyof typeof scores]}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              {candidateData.AI_report_link && (
                <a
                  href={candidateData.AI_report_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-3 hover:bg-blue-100 rounded transition-colors w-full justify-center"
                >
                  <Eye size={18} />
                  View AI Score Details
                </a>
              )}
            </div>

            {/* Right Column - CV or Profile */}
            <div className="flex items-center justify-center">
              {candidateData.CV_PDF_link ? (
                <a
                  href={candidateData.CV_PDF_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gray-200 w-full h-96 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <span className="text-gray-700 font-medium text-center p-4">
                    View CV (PDF)
                  </span>
                </a>
              ) : (
                <div className="border border-gray-200 w-full h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden">
                  <span className="text-gray-600 text-sm">No CV Available</span>
                </div>
              )}
            </div>
          </div>

          {/* Job Description Section */}
          <div className="mt-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 p-6 border-b border-gray-200">
              Job Description - {candidateData.job_profile_title}
            </h2>

            <div className="p-6 space-y-6">
              {[
                { title: "Knowledge", content: jobDetails.knowledge },
                { title: "Skills", content: jobDetails.skills },
                { title: "Values", content: jobDetails.values },
                { title: "Experience", content: jobDetails.experience },
                { title: "Certifications", content: jobDetails.certifications },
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
