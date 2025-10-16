import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const FeedbackForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const candidate = location.state?.candidate;

  const {
    name = "Kithmina Adithya",
    email = "admin@bond.com",
    processName = "Technical Interview",
  } = candidate || {};

  const [basicQualifications, setBasicQualifications] = useState(0);
  const [additionalQualifications, setAdditionalQualifications] = useState(0);
  const [additionalExperience, setAdditionalExperience] = useState(0);
  const [achievements, setAchievements] = useState(0);
  const [performance, setPerformance] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [totalMarks, setTotalMarks] = useState(0);

  useEffect(() => {
    const total =
      Number(basicQualifications) +
      Number(additionalQualifications) +
      Number(additionalExperience) +
      Number(achievements) +
      Number(performance);
    setTotalMarks(total);
  }, [
    basicQualifications,
    additionalQualifications,
    additionalExperience,
    achievements,
    performance,
  ]);

  const handleNumberInput = (value: string, max: number, setter: Function) => {
    const numValue = Math.min(Number(value) || 0, max);
    setter(numValue);
  };

  const handleSubmit = () => {
    console.log({
      name,
      email,
      processName,
      basicQualifications,
      additionalQualifications,
      additionalExperience,
      achievements,
      performance,
      totalMarks,
      feedback,
    });
    alert("✅ Feedback submitted successfully!");
    navigate("/interviews");
  };

 const handleBack = () => {
    navigate(-1); // Navigate to the previous page
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Interview Feedback Form
        </h1>

        <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
          {/* Candidate Info */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Candidate Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={name}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interview Process
                </label>
                <input
                  type="text"
                  value={processName}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Marks Section */}
          <div className="border-b pb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Evaluation Marks
            </h2>

            {[
              {
                label: "Basic Qualifications",
                max: 30,
                value: basicQualifications,
                setter: setBasicQualifications,
              },
              {
                label: "Relevant Additional Qualifications",
                max: 15,
                value: additionalQualifications,
                setter: setAdditionalQualifications,
              },
              {
                label: "Relevant Additional Experience",
                max: 15,
                value: additionalExperience,
                setter: setAdditionalExperience,
              },
              {
                label: "Achievements",
                max: 10,
                value: achievements,
                setter: setAchievements,
              },
              {
                label: "Performance at the Interview",
                max: 30,
                value: performance,
                setter: setPerformance,
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4 mb-3">
                <label className="flex-1 text-sm font-medium text-gray-700">
                  {item.label}{" "}
                  <span className="text-gray-500">(Max: {item.max})</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={item.max}
                  value={item.value}
                  onChange={(e) =>
                    handleNumberInput(e.target.value, item.max, item.setter)
                  }
                  className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}

            <div className="flex items-center gap-4 pt-4 border-t">
              <label className="flex-1 text-base font-semibold text-gray-900">
                Total Marks{" "}
                <span className="text-gray-500 font-normal">(Out of 100)</span>
              </label>
              <div className="w-32 px-4 py-2 border-2 border-blue-500 bg-blue-50 rounded-lg text-center">
                <span className="text-lg font-bold text-blue-700">
                  {totalMarks}
                </span>
              </div>
            </div>
          </div>

          {/* Feedback */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Feedback <span className="text-red-500">*</span>
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={6}
              placeholder="Provide detailed feedback about the candidate's performance..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Submit Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;
