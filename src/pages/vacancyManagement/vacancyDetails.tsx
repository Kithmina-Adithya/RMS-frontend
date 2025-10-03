import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Edit, Trash2, Calendar, X } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import CloseVacancyModal from "./closeVacancy";

interface CVSelector {
  id: number;
  name: string;
}

interface VacancyData {
  vacancy_id: number;
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
  status: "Active" | "Upcoming" | "Deactive";
  count?: number;
  application_count?: number;
  max_vacancy_count?: number;
  start_date?: string;
  end_date?: string;
  cv_selectors?: CVSelector[]; // <- change from string[] to CVSelector[]
  interview_process?: string[];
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
  job_profile_title: "",
  count: 0,
  start_date: "",
  end_date: "",
  cv_selectors: [] as CVSelector[], // <- use CVSelector instead of string
  interview_process: [] as string[],
});


  const [newInterviewProcess, setNewInterviewProcess] = useState("");
const [availableCVSelectors, setAvailableCVSelectors] = useState<CVSelector[]>([]);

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
      const response = await api.get(`/vacancy/${id}`);
      const jobData = response.data.data;

      // Map CV selectors from API if available
      const cvSelectors: CVSelector[] = jobData.cv_selectors_list?.map((cv: any) => ({
  id: cv.id,
  name: cv.name
})) || [];

setAvailableCVSelectors(cvSelectors);

const vacancyData: VacancyData = {
  vacancy_id: jobData.vacancy_id,
  job_profile_id: jobData.job_profile_id,
  job_profile_title: jobData.job_profile_title,
  department_name: jobData.department_name,
  count: jobData.count || 0,
  application_count: jobData.application_count || 0,
  max_vacancy_count: jobData.max_vacancy_count || 50,
  status: jobData.status,
  start_date: jobData.start_date,
  end_date: jobData.end_date,
  cv_selectors: cvSelectors, // ← use the mapped array here
  interview_process: jobData.interview_process || [],
};


      setVacancy(vacancyData);

      setFormData({
        job_profile_title: vacancyData.job_profile_title || "",
        count: vacancyData.count || 0,
        start_date: vacancyData.start_date || "",
        end_date: vacancyData.end_date || "",
        cv_selectors: vacancyData.cv_selectors || [],
        interview_process: vacancyData.interview_process || [],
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

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (field: 'start_date' | 'end_date', value: string) => {
    if (field === 'start_date') {
      if (formData.end_date && value > formData.end_date) {
        setFormData({ ...formData, start_date: value, end_date: "" });
      } else {
        setFormData({ ...formData, start_date: value });
      }
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasEditVacancies = allowedFeatureIds.includes("VM005");
  const hasCloseVacancies = allowedFeatureIds.includes("VM006");
  const hasDeleteUpcomingVacancies = allowedFeatureIds.includes("VM009");

  const handleEditClick = () => setIsEditMode(true);
  
  const handleCancelEdit = () => {
    setIsEditMode(false);
    if (vacancy) {
      setFormData({
        job_profile_title: vacancy.job_profile_title,
        count: vacancy.count || 0,
        start_date: vacancy.start_date || "",
        end_date: vacancy.end_date || "",
        cv_selectors: vacancy.cv_selectors || [],
        interview_process: vacancy.interview_process || [],
      });
    }
  };

  const handleSave = async () => {
    if (!vacancy) return;

    if (!formData.start_date) return alert("Please select a start date.");
    if (!formData.end_date) return alert("Please select an end date.");
    if (formData.end_date < formData.start_date) return alert("End date cannot be before start date.");

    setIsSaving(true);
    try {
      await api.put(`/vacancy/${vacancy.vacancy_id}`, {
        job_profile_id: vacancy.job_profile_id,
        job_profile_title: formData.job_profile_title,
        department_name: vacancy.department_name,
        count: formData.count,
        start_date: formData.start_date,
        end_date: formData.end_date,
      });

      setVacancy({ ...vacancy, ...formData });
      setIsEditMode(false);
    } catch (error) {
      console.error("Failed to update vacancy:", error);
      alert("Failed to update vacancy. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseClick = () => setIsCloseModalOpen(true);

  const handleConfirmClose = async () => {
    if (!vacancy) return;
    setIsClosingVacancy(true);
    try {
      await api.put(`/vacancy/${vacancy.vacancy_id}/close`);
      navigate("/vacancy", { state: { message: "Vacancy successfully removed.", type: "success" } });
    } catch (error) {
      console.error("Failed to close vacancy:", error);
    } finally {
      setIsClosingVacancy(false);
      setIsCloseModalOpen(false);
    }
  };

  const handleCloseModal = () => setIsCloseModalOpen(false);

  const toggleCVSelector = (selectorId: number, selectorName: string) => {
  setFormData(prev => ({
    ...prev,
    cv_selectors: prev.cv_selectors.some(s => s.id === selectorId)
      ? prev.cv_selectors.filter(s => s.id !== selectorId)
      : [...prev.cv_selectors, { id: selectorId, name: selectorName }]
  }));
};


  const toggleInterviewProcess = (process: string) => {
    setFormData(prev => ({
      ...prev,
      interview_process: prev.interview_process.includes(process)
        ? prev.interview_process.filter(p => p !== process)
        : [...prev.interview_process, process]
    }));
  };

  const addInterviewProcess = () => {
    if (newInterviewProcess.trim() && !formData.interview_process.includes(newInterviewProcess.trim())) {
      setFormData(prev => ({ ...prev, interview_process: [...prev.interview_process, newInterviewProcess.trim()] }));
      setNewInterviewProcess("");
    }
  };

  const removeInterviewProcess = (process: string) => {
    setFormData(prev => ({ ...prev, interview_process: prev.interview_process.filter(p => p !== process) }));
  };

  if (isLoading) return <div className="min-h-screen bg-gray-50 p-6">Loading...</div>;
  if (error || !vacancy) return <div className="min-h-screen bg-gray-50 p-6">Vacancy not found</div>;


  const defaultInterviewProcesses = ["HR Interview", "Technical Interview"];

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{vacancy.job_profile_title}</h1>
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
              <label className="block text-sm font-medium text-gray-900 mb-2">Job Profile</label>
              {isEditMode ? (
                <input 
                  type="text" 
                  value={formData.job_profile_title} 
                  onChange={(e) => setFormData({ ...formData, job_profile_title: e.target.value })} 
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" 
                  placeholder="Software Engineer" 
                />
              ) : (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {vacancy.job_profile_title}
                </div>
              )}
            </div>

            {/* No of Positions */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">No of Positions</label>
              {isEditMode ? (
                <input 
                  type="number" 
                  value={formData.count} 
                  onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) || 0 })} 
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" 
                  placeholder="100" 
                  min="0" 
                />
              ) : (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {vacancy.count}
                </div>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Start Date</label>
              {isEditMode ? (
                <input 
                  type="date" 
                  value={formatDateForDateInput(formData.start_date)} 
                  onChange={(e) => handleDateChange('start_date', e.target.value)} 
                  min={getTodayDate()} 
                  className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" 
                />
              ) : (
                <div className="relative w-full px-4 py-5 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {formatDateForInput(vacancy.start_date)}
                  <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">End Date</label>
              {isEditMode ? (
                <input 
                  type="date" 
                  value={formatDateForDateInput(formData.end_date)} 
                  onChange={(e) => handleDateChange('end_date', e.target.value)} 
                  min={formData.start_date || getTodayDate()} 
                  disabled={!formData.start_date} 
                  className={`w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 ${!formData.start_date ? 'border-gray-300 bg-white cursor-not-allowed' : 'border-blue-300'}`} 
                />
              ) : (
                <div className="relative w-full px-4 py-5 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {formatDateForInput(vacancy.end_date)}
                  <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>

            {/* CV Selectors */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">CV Selectors</label>
              {isEditMode ? (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="space-y-2">
                    {availableCVSelectors.map((selector) => (
                      <label key={selector.id} className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={formData.cv_selectors.some(s => s.id === selector.id)} 
                          onChange={() => toggleCVSelector(selector.id, selector.name)} 
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" 
                        />
                        <span className="text-gray-900">{selector.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="space-y-2">
                    {formData.cv_selectors.length > 0 ? (
                      formData.cv_selectors.map((selector) => (
                        <label key={selector.id} className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked 
                            disabled 
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded" 
                          />
                          <span className="text-gray-900">{selector.name}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No CV selectors assigned</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Interview Process */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Add Interview Process (Optional)</label>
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
                    {[...defaultInterviewProcesses, ...formData.interview_process.filter(p => !defaultInterviewProcesses.includes(p))].map((process) => (
                      <label key={process} className="flex items-center justify-between space-x-2">
                        <div className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={formData.interview_process.includes(process)} 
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
                  <div className="space-y-2">
                    {formData.interview_process.length > 0 ? (
                      formData.interview_process.map((process) => (
                        <label key={process} className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked 
                            disabled 
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded" 
                          />
                          <span className="text-gray-900">{process}</span>
                        </label>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No interview processes added</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CloseVacancyModal 
        isOpen={isCloseModalOpen} 
        onClose={handleCloseModal} 
        onConfirm={handleConfirmClose} 
        vacancyTitle={vacancy.job_profile_title} 
        loading={isClosingVacancy} 
      />
    </>
  );
};

export default VacancyDetailsPage;