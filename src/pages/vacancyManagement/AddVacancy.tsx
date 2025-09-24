import React, { useState } from "react";
import { X, Search, Calendar, Plus } from "lucide-react";

interface AddVacancyProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vacancyData: VacancyFormData) => void;
}

interface VacancyFormData {
  jobProfile: string;
  numberOfVacancies: number;
  startDate: string;
  endDate: string;
  cvSelectors: string[];
  interviewProcess: string;
}

const AddVacancy: React.FC<AddVacancyProps> = ({ isOpen, onClose, onSave }) => {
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

  // Mock data - replace with actual data from your API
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
    onSave(formData);
    onClose();
    // Reset form
    setFormData({
      jobProfile: "",
      numberOfVacancies: 0,
      startDate: "",
      endDate: "",
      cvSelectors: [],
      interviewProcess: "",
    });
  };

  const handleCvSelectorToggle = (selector: string) => {
    setFormData((prev) => ({
      ...prev,
      cvSelectors: prev.cvSelectors.includes(selector)
        ? prev.cvSelectors.filter((s) => s !== selector)
        : [...prev.cvSelectors, selector],
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-blue-100/50 bg-opacity-100 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[120vh] max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Add Vacancy</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-80px)]">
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
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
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
              No of Vacancies <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              placeholder="Enter Number of Vacancies"
              value={formData.numberOfVacancies || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  numberOfVacancies: parseInt(e.target.value) || 0,
                }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              required
              min="1"
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, startDate: e.target.value }))
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
              />
              
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                required
                min={formData.startDate}
              />
              
            </div>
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
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            {cvSelectorSearch && (
              <div className="mt-1 max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                {filteredCvSelectors.map((selector) => (
                  <div
                    key={selector}
                    onClick={() => handleCvSelectorToggle(selector)}
                    className={`px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex items-center justify-between ${
                      formData.cvSelectors.includes(selector) ? "bg-blue-50" : ""
                    }`}
                  >
                    <span>{selector}</span>
                    {formData.cvSelectors.includes(selector) && (
                      <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-2 h-2 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {formData.cvSelectors.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">Selected CV Selectors:</p>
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
              Add Interview Process (Optional)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter Interview process"
                value={formData.interviewProcess}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    interviewProcess: e.target.value,
                  }))
                }
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-500 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVacancy;