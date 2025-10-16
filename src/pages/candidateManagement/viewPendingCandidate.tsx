import { Mail, Phone, Briefcase, Eye, CheckCircle, X } from "lucide-react";
import { authService } from "../../services/auth";

export default function CandidateView() {
  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasShortlistRejectApplication = allowedFeatureIds.includes("CM001");

  const handleApproveClick = () => {
    // Handle approve action here
    alert("Candidate Approved");
  };

  const handleRejectClick = () => {
    // Handle reject action here
    alert("Candidate Rejected");
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="min-h-screen p-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-blue-50 to-gray-100 border border-gray-100 rounded-lg p-4 mb-4 shadow-sm">
            {/* Header Card */}
            <div className="p-4 mb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Kithmina Adithya
                </h2>
                <div className="flex items-center gap-1 text-sm text-gray-700">
                  <Briefcase size={16} />
                  <span>Software Engineer</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-700">
                  <Mail size={16} />
                  <span>kithmina@gmail.com</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-700">
                  <Phone size={16} />
                  <span>077 777 7777</span>
                </div>
                {hasShortlistRejectApplication && (
                  <div className="flex gap-4">
                    <button
                      onClick={handleApproveClick}
                      className="flex items-center gap-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg shadow-lg transition-all"
                    >
                      <CheckCircle size={16} />
                      Shortlist
                    </button>

                    <button
                      onClick={handleRejectClick}
                      className="flex items-center gap-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-lg transition-all"
                    >
                      <X size={16} />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-20">
            {/* Left Column - Scores */}
            <div className="space-y-8">
              {/* Score Cards */}
              <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-2 shadow-sm space-y-3">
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

              <button className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-2 hover:bg-blue-100 rounded transition-colors">
                <Eye size={18} />
                View AI Score
              </button>
            </div>

            {/* Right Column - Image */}
            <div className="flex items-center justify-center">
              <div className="border border-gray-200 w-100 h-120 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden"></div>
            </div>
          </div>

          {/* Job Description Section */}
          <div className="mt-6 bg-white rounded-lg shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 p-4">
              Job Description
            </h2>

            <div className="p-6 space-y-4">
              {[
                "Knowledge",
                "Skills",
                "Values",
                "Experience",
                "Certifications",
              ].map((section) => (
                <div key={section}>
                  <h3 className="font-bold text-gray-800 mb-2">{section}</h3>
                  <div className="bg-white rounded-lg border border-blue-400 mb-4 p-4">
                    <p className="text-gray-600 text-sm leading-relaxed">
                      We are looking for a skilled Software Engineer to build,
                      test, and maintain reliable software solutions. You'll
                      work in a collaborative team to deliver high-quality,
                      scalable, and efficient applications that meet business
                      and user needs.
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
