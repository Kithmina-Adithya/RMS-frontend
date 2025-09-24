import React, { useState, useEffect } from "react";
import { X, Search, Calendar, Plus } from "lucide-react";

interface EditVacancyProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vacancyData: VacancyFormData) => void;
  initialData?: VacancyFormData | null;
}

interface VacancyFormData {
  jobProfile: string;
  numberOfPositions: number;
  startDate: string;
  endDate: string;
  cvSelectors: string[];
  interviewProcesses: string[];
}

const EditVacancy: React.FC<EditVacancyProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialData 
}) => {
  const [formData, setFormData] = useState<VacancyFormData>({
    jobProfile: "",
    numberOfPositions: 0,
    startDate: "",
    endDate: "",
    cvSelectors: [],
    interviewProcesses: [],
  });

  const [jobProfileSearch, setJobProfileSearch] = useState("");
  const [cvSelectorSearch, setCvSelectorSearch] = useState("");
  const [newInterviewProcess, setNewInterviewProcess] = useState("");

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

  const availableCvSelectors = [
    "Kithmina Adithya",
    "Ramesh Kalhara",
    "Ravindu Gajasingha",
    "John Smith - HR Manager",
    "Sarah Johnson - Technical Lead",
    "Mike Davis - Department Head",
    "Emily Wilson - Senior Developer",
    "David Brown - Project Manager",
  ];

  // Load initial data when component opens or initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
      setJobProfileSearch(initialData.jobProfile);
    } else {
      // Reset form for new vacancy
      const resetForm = {
        jobProfile: "",
        numberOfPositions: 0,
        startDate: "",
        endDate: "",
        cvSelectors: [],
        interviewProcesses: [],
      };
      setFormData(resetForm);
      setJobProfileSearch("");
    }
  }, [initialData, isOpen]);

  const filteredJobProfiles = jobProfiles.filter((profile) =>
    profile.toLowerCase().includes(jobProfileSearch.toLowerCase())
  );

  const filteredCvSelectors = availableCvSelectors.filter((selector) =>
    selector.toLowerCase().includes(cvSelectorSearch.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleCvSelectorToggle = (selector: string) => {
    setFormData((prev) => ({
      ...prev,
      cvSelectors: prev.cvSelectors.includes(selector)
        ? prev.cvSelectors.filter((s) => s !== selector)
        : [...prev.cvSelectors, selector],
    }));
  };

  const handleAddInterviewProcess = () => {
    if (newInterviewProcess.trim() && !formData.interviewProcesses.includes(newInterviewProcess.trim())) {
      setFormData((prev) => ({
        ...prev,
        interviewProcesses: [...prev.interviewProcesses, newInterviewProcess.trim()],
      }));
      setNewInterviewProcess("");
    }
  };

  const handleRemoveInterviewProcess = (process: string) => {
    setFormData((prev) => ({
      ...prev,
      interviewProcesses: prev.interviewProcesses.filter((p) => p !== process),
    }));
  };

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return "";
    // If it's already in YYYY-MM-DD format, return as is
    if (dateString.includes("-")) return dateString;
    // If it's in DD/MM/YYYY format, convert it
    const parts = dateString.split("/");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    return dateString;
  };

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-GB');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Vacancy Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Job Profile */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Profile
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={formData.jobProfile}
                readOnly
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Number of Positions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              No of Positions
            </label>
            <input
              type="number"
              value={formData.numberOfPositions || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  numberOfPositions: parseInt(e.target.value) || 0,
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
              Start Date
            </label>
            <div className="relative">
              <input
                type="text"
                value={formatDateForDisplay(formData.startDate)}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <div className="relative">
              <input
                type="text"
                value={formatDateForDisplay(formData.endDate)}
                readOnly
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>
          </div>

          {/* CV Selectors */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CV Selectors
            </label>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Select by Name"
                value={cvSelectorSearch}
                onChange={(e) => setCvSelectorSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Selected CV Selectors */}
            <div className="space-y-2 mb-3">
              {formData.cvSelectors.map((selector) => (
                <div
                  key={selector}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                >
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded-sm flex items-center justify-center mr-3">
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
                    <span className="text-sm font-medium text-gray-700">{selector}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCvSelectorToggle(selector)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Available CV Selectors Dropdown */}
            {cvSelectorSearch && (
              <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                {filteredCvSelectors
                  .filter(selector => !formData.cvSelectors.includes(selector))
                  .map((selector) => (
                    <div
                      key={selector}
                      onClick={() => {
                        handleCvSelectorToggle(selector);
                        setCvSelectorSearch("");
                      }}
                      className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      {selector}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Interview Process */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Interview Process (Optional)
            </label>
            <div className="relative mb-3">
              <input
                type="text"
                placeholder="Enter Interview Process"
                value={newInterviewProcess}
                onChange={(e) => setNewInterviewProcess(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterviewProcess())}
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <button
                type="button"
                onClick={handleAddInterviewProcess}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-500 hover:text-blue-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Interview Process List */}
            <div className="space-y-2">
              {formData.interviewProcesses.map((process) => (
                <div
                  key={process}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                >
                  <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded-sm flex items-center justify-center mr-3">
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
                    <span className="text-sm font-medium text-gray-700">{process}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveInterviewProcess(process)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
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

export default EditVacancy;