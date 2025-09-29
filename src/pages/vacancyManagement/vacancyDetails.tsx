import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Edit, Trash2, Calendar, X } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import CloseVacancyModal from "./closeVacancy";

interface VacancyData {
  id: number;
  title: string;
  department: string;
  department_id: number;
  status: "Active" | "Deactive" | "Upcoming";
  vacancies?: number;
  users?: number;
  start_date?: string;
  end_date?: string;
  cv_selectors?: string[];
  interview_processes?: string[];
  description?: string;
  requirements?: string[];
  responsibilities?: string[];
}

const VacancyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vacancy, setVacancy] = useState<VacancyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isClosingVacancy, setIsClosingVacancy] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Editable form state
  const [formData, setFormData] = useState({
    title: "",
    vacancies: 0,
    start_date: "",
    end_date: "",
    cv_selectors: [] as string[],
    interview_processes: [] as string[],
  });

  const [newInterviewProcess, setNewInterviewProcess] = useState("");

  // Fetch vacancy details
  useEffect(() => {
    const fetchVacancyDetails = async () => {
      if (!id) {
        setError("No vacancy ID provided");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.get(`/job-profiles/${id}`);

        const jobData = response.data.data;
        const vacancyData: VacancyData = {
          id: jobData.job_profile_id,
          title: jobData.job_title,
          department: jobData.department_name,
          department_id: jobData.department_id,
          vacancies: jobData.vacancies_count || 0,
          users: jobData.users_count || 0,
          status: jobData.is_active ? "Active" : "Deactive",
          start_date: jobData.start_date,
          end_date: jobData.end_date,
          cv_selectors: jobData.cv_selectors || [],
          interview_processes: jobData.interview_processes || [],
          description: jobData.description,
          requirements: jobData.requirements,
          responsibilities: jobData.responsibilities,
        };

        setVacancy(vacancyData);
        
        // Initialize form data
        setFormData({
          title: vacancyData.title,
          vacancies: vacancyData.vacancies || 0,
          start_date: vacancyData.start_date || "",
          end_date: vacancyData.end_date || "",
          cv_selectors: vacancyData.cv_selectors || [],
          interview_processes: vacancyData.interview_processes || [],
        });
      } catch (error) {
        console.error("Failed to fetch vacancy details:", error);
        setError("Failed to load vacancy details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchVacancyDetails();
  }, [id]);

  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const year = date.getFullYear();
      return `${month} / ${day} / ${year}`;
    } catch {
      return "";
    }
  };

  // Convert date string to YYYY-MM-DD format for date input
  const formatDateForDateInput = (dateString?: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
  };

  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Handle date change from date picker with validation
  const handleDateChange = (field: 'start_date' | 'end_date', value: string) => {
    if (field === 'start_date') {
      // If changing start date and it's after current end date, clear end date
      if (formData.end_date && value > formData.end_date) {
        setFormData({ ...formData, start_date: value, end_date: "" });
      } else {
        setFormData({ ...formData, start_date: value });
      }
    } else {
      // End date validation is handled by min attribute in input
      setFormData({ ...formData, [field]: value });
    }
  };

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasEditVacancies = allowedFeatureIds.includes("VM005");
  const hasCloseVacancies = allowedFeatureIds.includes("VM006");
  const hasDeleteUpcomingVacancies = allowedFeatureIds.includes("VM009");

  const handleEditClick = () => {
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    // Reset form data
    if (vacancy) {
      setFormData({
        title: vacancy.title,
        vacancies: vacancy.vacancies || 0,
        start_date: vacancy.start_date || "",
        end_date: vacancy.end_date || "",
        cv_selectors: vacancy.cv_selectors || [],
        interview_processes: vacancy.interview_processes || [],
      });
    }
  };

  const handleSave = async () => {
    if (!vacancy) return;

    // Validation before saving
    if (!formData.start_date) {
      alert("Please select a start date.");
      return;
    }

    if (!formData.end_date) {
      alert("Please select an end date.");
      return;
    }

    if (formData.end_date < formData.start_date) {
      alert("End date cannot be before start date.");
      return;
    }

    setIsSaving(true);
    try {
      await api.put(`/job-profiles/${vacancy.id}`, {
        job_title: formData.title,
        vacancies_count: formData.vacancies,
        start_date: formData.start_date,
        end_date: formData.end_date,
        cv_selectors: formData.cv_selectors,
        interview_processes: formData.interview_processes,
      });

      // Update local state
      setVacancy({
        ...vacancy,
        title: formData.title,
        vacancies: formData.vacancies,
        start_date: formData.start_date,
        end_date: formData.end_date,
        cv_selectors: formData.cv_selectors,
        interview_processes: formData.interview_processes,
      });

      setIsEditMode(false);
    } catch (error) {
      console.error("Failed to update vacancy:", error);
      alert("Failed to update vacancy. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseClick = () => {
    setIsCloseModalOpen(true);
  };

  const handleConfirmClose = async () => {
    if (!vacancy) return;

    setIsClosingVacancy(true);
    try {
      await api.put(`/vacancies/${vacancy.id}/close`);
      navigate("/vacancy", {
        state: {
          message: "Vacancy successfully removed.",
          type: "success",
        },
      });
    } catch (error) {
      console.error("Failed to close vacancy:", error);
    } finally {
      setIsClosingVacancy(false);
      setIsCloseModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsCloseModalOpen(false);
  };

  const toggleCVSelector = (selector: string) => {
    setFormData(prev => ({
      ...prev,
      cv_selectors: prev.cv_selectors.includes(selector)
        ? prev.cv_selectors.filter(s => s !== selector)
        : [...prev.cv_selectors, selector]
    }));
  };

  const toggleInterviewProcess = (process: string) => {
    setFormData(prev => ({
      ...prev,
      interview_processes: prev.interview_processes.includes(process)
        ? prev.interview_processes.filter(p => p !== process)
        : [...prev.interview_processes, process]
    }));
  };

  const addInterviewProcess = () => {
    if (newInterviewProcess.trim() && !formData.interview_processes.includes(newInterviewProcess.trim())) {
      setFormData(prev => ({
        ...prev,
        interview_processes: [...prev.interview_processes, newInterviewProcess.trim()]
      }));
      setNewInterviewProcess("");
    }
  };

  const removeInterviewProcess = (process: string) => {
    setFormData(prev => ({
      ...prev,
      interview_processes: prev.interview_processes.filter(p => p !== process)
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vacancy) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-red-600 text-xl mb-4">
              {error || "Vacancy not found"}
            </div>
            <button
              onClick={() => navigate("/vacancy")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            >
              Back to Vacancies
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Available CV selectors and interview processes
  const availableCVSelectors = [
    "Kithumina Adithya",
    "Ramesh Kalhara",
    "Ravindu Gajasingha",
  ];

  const defaultInterviewProcesses = ["HR Interview", "Technical Interview"];

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {vacancy.title}
                </h1>
                <p className="text-gray-600 text-sm">
                  Manage all vacancies with ease. Add, update, activate, or deactivate vacancies to keep your organization structured and efficient.
                </p>
              </div>
              <div className="flex space-x-3">
                {!isEditMode ? (
                  <>
                    {hasEditVacancies && (
                      <button
                        onClick={handleEditClick}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                    )}
                    {hasCloseVacancies && vacancy.status === "Active" && (
                      <button
                        onClick={handleCloseClick}
                        className="bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 px-4 py-2 flex items-center space-x-2 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Close Vacancy</span>
                      </button>
                    )}
                    {hasDeleteUpcomingVacancies && vacancy.status === "Upcoming" && (
                      <button
                        onClick={handleCloseClick}
                        className="bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 px-4 py-2 flex items-center space-x-2 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleCancelEdit}
                      className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg border border-gray-300 transition-colors"
                      disabled={isSaving}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors disabled:bg-blue-400"
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
            {/* Job Profile */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Job Profile
              </label>
              {isEditMode ? (
                <div className="relative">
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                    placeholder="Software Engineer"
                  />
                </div>
              ) : (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {vacancy.title}
                </div>
              )}
            </div>

            {/* No of Positions */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                No of Positions
              </label>
              {isEditMode ? (
                <input
                  type="number"
                  value={formData.vacancies}
                  onChange={(e) => setFormData({ ...formData, vacancies: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                  placeholder="100"
                  min="0"
                />
              ) : (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {vacancy.vacancies}
                </div>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Start Date
              </label>
              {isEditMode ? (
                <div className="relative">
                  <input
                    type="date"
                    value={formatDateForDateInput(formData.start_date)}
                    onChange={(e) => handleDateChange('start_date', e.target.value)}
                    min={getTodayDate()}
                    className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                  />
                </div>
              ) : (
                <div className="relative w-full px-4 py-5 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {formatDateForInput(vacancy.start_date)}
                  <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                End Date
              </label>
              {isEditMode ? (
                <div className="relative">
                  <input
                    type="date"
                    value={formatDateForDateInput(formData.end_date)}
                    onChange={(e) => handleDateChange('end_date', e.target.value)}
                    min={formData.start_date || getTodayDate()}
                    disabled={!formData.start_date}
                    className={`w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 ${
                      !formData.start_date 
                        ? 'border-gray-300 bg-white cursor-not-allowed' 
                        : 'border-blue-300'
                    }`}
                  />
                  {!formData.start_date && (
                    <p className="text-xs text-gray-500 mt-1">
                      Please select a start date first
                    </p>
                  )}
                </div>
              ) : (
                <div className="relative w-full px-4 py-5 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {formatDateForInput(vacancy.end_date)}
                  <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>

            {/* CV Selectors */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                CV Selectors
              </label>
              {isEditMode ? (
                <div className="border border-gray-300 rounded-lg p-4">
                  <input
                    type="text"
                    placeholder="Select by Name"
                    className="w-full px-4 py-2 border border-blue-300 rounded-lg mb-3 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                  />
                  <div className="space-y-2">
                    {availableCVSelectors.map((selector) => (
                      <label key={selector} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.cv_selectors.includes(selector)}
                          onChange={() => toggleCVSelector(selector)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-900">{selector}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4">
                  <input
                    type="text"
                    placeholder="Select by Name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 bg-white cursor-not-allowed"
                    disabled
                  />
                  <div className="space-y-2">
                    {formData.cv_selectors.map((selector) => (
                      <label key={selector} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked
                          disabled
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                        />
                        <span className="text-gray-900">{selector}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interview Process */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Add Interview Process (Optional)
              </label>
              {isEditMode ? (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="flex space-x-2 mb-3">
                    <input
                      type="text"
                      value={newInterviewProcess}
                      onChange={(e) => setNewInterviewProcess(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addInterviewProcess()}
                      placeholder="Enter Interview Process"
                      className="flex-1 px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                    />
                    <button
                      onClick={addInterviewProcess}
                      className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 border border-gray-300"
                    >
                      +
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[...defaultInterviewProcesses, ...formData.interview_processes.filter(p => !defaultInterviewProcesses.includes(p))].map((process) => (
                      <label key={process} className="flex items-center justify-between space-x-2">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.interview_processes.includes(process)}
                            onChange={() => toggleInterviewProcess(process)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-gray-900">{process}</span>
                        </div>
                        {!defaultInterviewProcesses.includes(process) && (
                          <button
                            onClick={() => removeInterviewProcess(process)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4">
                  <input
                    type="text"
                    placeholder="Enter Interview Process"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 bg-white cursor-not-allowed"
                    disabled
                  />
                  <div className="space-y-2">
                    {formData.interview_processes.map((process) => (
                      <label key={process} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked
                          disabled
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                        />
                        <span className="text-gray-900">{process}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Close Vacancy Modal */}
      <CloseVacancyModal
        isOpen={isCloseModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmClose}
        vacancyTitle={vacancy.title}
        loading={isClosingVacancy}
      />
    </>
  );
};

export default VacancyDetailsPage;