import React, { useState, useRef } from "react";
import {
  Mail,
  Phone,
  Briefcase,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function CandidateView() {
  const [showDetails, setShowDetails] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  const scrollToDetails = () => {
    setShowDetails(true);
    setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const pipelineSteps = [
    { name: "Pending", status: "done", person: "Kithmina Adithya" },
    { name: "Shortlisted", status: "pending", person: "Kithmina Adithya" },
    { name: "Interview Processing", status: "pending", person: null },
    { name: "Interview Done", status: "pending", person: null },
    { name: "Approved", status: "pending", person: null },
    { name: "Recruited/Rejected", status: "pending", person: null },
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

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {!showDetails ? (
        /* First View - Pipeline Status */
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Candidate Header Card */}
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <h2 className="text-lg font-bold text-gray-800">
                    Kithmina Adithya
                  </h2>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Briefcase size={16} />
                    <span className="text-sm">Software Engineer</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail size={16} />
                    <span className="text-sm">kithmina@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone size={16} />
                    <span className="text-sm">077 777 7777</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Centered Chevron Down Button */}
            <div className="flex justify-center">
              <button
                onClick={scrollToDetails}
                className="w-10 h-10 bg-blue-300 hover:bg-blue-400 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronDown size={20} className="animate-bounce" />
              </button>
            </div>

            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8">
              {pipelineSteps.map((step, index) => (
                <React.Fragment key={step.name}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-14 h-14 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center`}
                    >
                      <span className="text-white font-bold text-xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-2 text-center w-30">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-8 h-0.5 bg-gray-300"></div>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4 max-w-6xl mx-auto min-h-screen bg-gray-50 p-6">
              {pipelineSteps
                .filter(
                  (step) =>
                    step.status !== "pending" || step.name === "Selection"
                )
                .map((step) => (
                  <div
                    key={step.name}
                    className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">
                          {step.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {step.status === "done"
                            ? `Done by ${step.person}`
                            : `Pending by ${step.person}`}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(
                          step.status
                        )}`}
                      >
                        {step.status === "done" ? "Done" : "Pending"}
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
            <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 mb-8 shadow-sm">
              {/* Header Card */}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-8 p-8">
                  <h2 className="text-2xl font-bold text-gray-800">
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
                  <div className="bg-gray-50 rounded-lg p-3 shadow-sm space-y-1">
                    {[
                      "Knowledge",
                      "Skills",
                      "Values",
                      "Experience",
                      "Certifications",
                    ].map((item) => (
                      <div key={item} className="space-y-1">
                        <div className="flex items-center justify-between p-2 rounded">
                          <span className="font-medium text-gray-700 text-sm">
                            {item}
                          </span>
                          <span className="text-cyan-600 font-semibold text-sm">
                            0%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-cyan-500 to-cyan-600 h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `0%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button className="border border-blue-200 bg-blue-50 flex items-center gap-2 text-blue-600 font-medium p-2 hover:bg-blue-100 rounded transition-colors w-full justify-center">
                    <Eye size={18} />
                    View AI Score
                  </button>
                </div>

                {/* Right Column - Image */}
                <div className="flex items-center justify-center">
                  <div className="border border-gray-200 w-full h-96 bg-gradient-to-br from-gray-300 to-gray-400 rounded-lg flex items-center justify-center overflow-hidden"></div>
                </div>
              </div>
            </div>

            {/* Centered Chevron Up Button */}
            <div className="flex justify-center">
              <button
                onClick={() => setShowDetails(false)}
                className="w-10 h-10 bg-blue-300 hover:bg-blue-400 text-white rounded-full shadow-lg transition-all flex items-center justify-center"
              >
                <ChevronUp size={20} className="animate-bounce" />
              </button>
            </div>
            {/* Pipeline Steps */}
            <div className="flex items-center justify-center gap-4 mb-12 p-8">
              {pipelineSteps.map((step, index) => (
                <React.Fragment key={step.name}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-14 h-14 rounded-full ${getStepColor(
                        step.status
                      )} flex items-center justify-center`}
                    >
                      <span className="text-white font-bold text-xl">✓</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 mt-2 text-center w-30">
                      {step.name}
                    </p>
                  </div>
                  {index < pipelineSteps.length - 1 && (
                    <div className="w-8 h-0.5 bg-gray-300"></div>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Status Cards */}
            <div className="space-y-4 max-w-6xl mx-auto min-h-screen bg-gray-50 p-6">
              {pipelineSteps
                .filter(
                  (step) =>
                    step.status !== "pending" || step.name === "Selection"
                )
                .map((step) => (
                  <div
                    key={step.name}
                    className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">
                          {step.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {step.status === "done"
                            ? `Done by ${step.person}`
                            : `Pending by ${step.person}`}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(
                          step.status
                        )}`}
                      >
                        {step.status === "done" ? "Done" : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}