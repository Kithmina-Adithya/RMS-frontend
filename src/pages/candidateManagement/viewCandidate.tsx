import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Briefcase,
  Eye,
} from "lucide-react";
import view from "../../assets/images/view.jpg";

export default function CandidateView() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Kithmina Adithya
              </h1>
              <p className="text-gray-600 text-sm">
                Manage all Candidates with ease. Upload CV, Select, Interview
                Schedule, Reschedule, Interview Feedback, Approve or Reject, and
                Recruit Candidates manage flow of recruiting candidates for each
                vacancy efficiently.
              </p>
            </div>

            {/* Candidate Card */}
            <div className="bg-gradient-to-r from-cyan-50 to-cyan-100 rounded-lg p-6 mb-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Kithmina Adithya
                  </h2>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Briefcase size={18} />
                    <span>Software Engineer</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail size={18} />
                    <span>kithmina@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone size={18} />
                    <span>077 777 7777</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center mb-8 relative">
              {[1, 2, 3, 4, 5, 6].map((step, index) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center text-lg font-semibold">
                      {step}
                    </div>
                  </div>
                  {index < 5 && (
                    <div className="w-16 h-0.5 bg-gray-300 mx-1"></div>
                  )}
                </React.Fragment>
              ))}

              {/* Scroll Down Button */}
              <button
                onClick={() => setShowDetails(true)}
                className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                aria-label="Scroll to details"
              >
                <ChevronDown size={20} className="text-gray-600" />
              </button>
            </div>

            {/* Status Message */}
            <div className="bg-yellow-100 border-l-4 border-yellow-400 p-4 rounded mt-16">
              <p className="text-gray-700">
                Shortlisting pending by Kithmina Adithya
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Second View - Candidate Details */
        <div className="min-h-screen p-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {/* Top Section */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                Kithmina Adithya
              </h1>
              <p className="text-gray-600 text-sm">
                Manage all Candidates with ease. Upload CV, Select, Interview
                Schedule, Reschedule, Interview Feedback, Approve or Reject, and
                Recruit Candidates manage flow of recruiting candidates for each
                vacancy efficiently.
              </p>
            </div>

            <div className="bg-gradient-to-r from-cyan-50 to-emerald-200 rounded-lg p-6 mb-6 shadow-sm">
              {/* Header Card */}
              <div className="p-6 mb-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800">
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
                </div>
              </div>

              <div className="grid grid-cols-2 gap-10">
                {/* Left Column - Scores */}
                <div className="space-y-8">
                  {/* Score Cards */}
                  <div className="bg-white rounded-lg p-4 shadow-sm space-y-3">
                    {[
                      "Knowledge",
                      "Skills",
                      "Values",
                      "Experience",
                      "Certifications",
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded"
                      >
                        <span className="font-medium text-gray-700">
                          {item}
                        </span>
                        <span className="text-cyan-600 font-semibold">0 %</span>
                      </div>
                    ))}
                  </div>

                  <button className="border border-cyan-200 bg-cyan-100 flex items-center gap-2 text-cyan-600 font-medium p-2 hover:bg-cyan-50 rounded transition-colors">
                    <Eye size={18} />
                    View AI Score
                  </button>
                </div>

                {/* Right Column - Image */}
                <div className="flex items-center justify-center">
                     <div className="w-100 h-120 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden">
                    <img
                      src={view}
                      alt="Office Building"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Scroll Up Button */}
            <button
              onClick={() => setShowDetails(false)}
              className="w-10 h-10 mx-auto flex items-center justify-center rounded-full bg-white border-2 border-gray-300 hover:bg-gray-50 transition-colors shadow-sm"
              aria-label="Scroll to pipeline"
            >
              <ChevronUp size={20} className="text-gray-600" />
            </button>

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
                    <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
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
      )}
    </div>
  );
}
