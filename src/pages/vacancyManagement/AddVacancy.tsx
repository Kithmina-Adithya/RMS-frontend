import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Search, Plus } from "lucide-react";

interface VacancyFormData {
  jobProfile: string;
  numberOfVacancies: number;
  startDate: string;
  endDate: string;
  cvSelectors: string[];
  interviewProcess: string;
}

const AddVacancyPage: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<VacancyFormData>({
    jobProfile: "",
    numberOfVacancies: 0,
    startDate: "",
    endDate: "",
    cvSelectors: [],
    interviewProcess: "",
  });

  const [jobProfileSearch, setJobProfileSearch] = useState("");
  const [cvSelectorSearch, setCvSelectorSearch] = useState("");

  // Mock data - replace with API calls
  const jobProfiles = [
    "Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "DevOps Engineer",
    "Product Manager",
    "UI/UX Designer",
  ];

  const cvSelectors = [
    "John Smith - HR Manager",
    "Sarah Johnson - Technical Lead",
    "Mike Davis - Department Head",
    "Emily Wilson - Senior Developer",
    "David Brown - Project Manager",
  ];

  const filteredJobProfiles = jobProfiles.filter((profile) =>
    profile.toLowerCase().includes(jobProfileSearch.toLowerCase())
  );

  const filteredCvSelectors = cvSelectors.filter((selector) =>
    selector.toLowerCase().includes(cvSelectorSearch.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Vacancy Data:", formData);
    // ✅ Replace with API call
    navigate(-1);
  };

  const handleCancel = () => navigate(-1);

  const handleCvSelectorToggle = (selector: string) => {
    setFormData((prev) => ({
      ...prev,
      cvSelectors: prev.cvSelectors.includes(selector)
        ? prev.cvSelectors.filter((s) => s !== selector)
        : [...prev.cvSelectors, selector],
    }));
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Vacancy</h1>
        <p className="text-gray-600">
          Create a new vacancy by filling out the details below.
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job Profile */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Profile <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by Job Profile"
                value={jobProfileSearch}
                onChange={(e) => setJobProfileSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            {jobProfileSearch && (
              <div className="mt-1 max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                {filteredJobProfiles.map((profile) => (
                  <div
                    key={profile}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, jobProfile: profile }));
                      setJobProfileSearch(profile);
                    }}
                    className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  >
                    {profile}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Number of Vacancies */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Vacancies <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              placeholder="Enter number of vacancies"
              value={formData.numberOfVacancies || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  numberOfVacancies: parseInt(e.target.value) || 0,
                }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              min="1"
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, endDate: e.target.value }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              min={formData.startDate}
            />
          </div>

          {/* CV Selectors */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CV Selectors <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by Name"
                value={cvSelectorSearch}
                onChange={(e) => setCvSelectorSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {cvSelectorSearch && (
              <div className="mt-1 max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                {filteredCvSelectors.map((selector) => (
                  <div
                    key={selector}
                    onClick={() => handleCvSelectorToggle(selector)}
                    className={`px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${
                      formData.cvSelectors.includes(selector)
                        ? "bg-blue-50"
                        : ""
                    }`}
                  >
                    <span>{selector}</span>
                    {formData.cvSelectors.includes(selector) && (
                      <X className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                ))}
              </div>
            )}

            {formData.cvSelectors.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">Selected:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.cvSelectors.map((selector) => (
                    <span
                      key={selector}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {selector.split(" - ")[0]}
                      <button
                        type="button"
                        onClick={() => handleCvSelectorToggle(selector)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interview Process */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interview Process (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter Interview Process"
                value={formData.interviewProcess}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    interviewProcess: e.target.value,
                  }))
                }
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <Plus className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-500" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-6">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVacancyPage;
