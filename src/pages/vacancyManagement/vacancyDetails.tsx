import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Edit, Trash2, Calendar, X, Search, Plus, FileCheck } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import CloseVacancyModal from "./closeVacancy";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";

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
  job_type?: string;
  work_location_type?: string;
  description?: string;
  requirements?: string;
  additional_details?: string;
  selector_details?: CVSelector[];
  interview_process?: string[];
}

interface JobProfileData {
  carder_amount: number;
  no_of_users: number;
}

const VacancyDetailsPage: React.FC = () => {
  const { hasUnsavedChanges, setHasUnsavedChanges } = useUnsavedChangesContext();

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [vacancy, setVacancy] = useState<VacancyData | null>(null);
  const [jobProfile, setJobProfile] = useState<JobProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Store original data to track changes
  const [originalData, setOriginalData] = useState({
    cv_selectors: [] as CVSelector[],
    interview_process: [] as string[],
  });

  // Editable form state
  const [formData, setFormData] = useState({
    job_profile_title: "",
    count: 0,
    application_count: 0,
    start_date: "",
    end_date: "",
    job_type: "",
    work_location_type: "",
    description: "",
    requirements: "",
    additional_details: "",
    cv_selectors: [] as CVSelector[],
    interview_process: [] as string[],
  });

  useEffect(() => {
    const isDirty =
      formData.count !== (vacancy?.count || 0) ||
      formData.start_date !== (vacancy?.start_date || "") ||
      formData.end_date !== (vacancy?.end_date || "") ||
      formData.job_type !== (vacancy?.job_type || "") ||
      formData.work_location_type !== (vacancy?.work_location_type || "") ||
      formData.description !== (vacancy?.description || "") ||
      formData.requirements !== (vacancy?.requirements || "") ||
      formData.additional_details !== (vacancy?.additional_details || "") ||
      JSON.stringify(formData.cv_selectors) !== JSON.stringify(originalData.cv_selectors) ||
      JSON.stringify(formData.interview_process) !== JSON.stringify(originalData.interview_process);
  
    setHasUnsavedChanges(isDirty);
  }, [formData, originalData, vacancy, setHasUnsavedChanges]);

  const [interviewProcessInput, setInterviewProcessInput] = useState("");

  // Search functionality for CV Selectors
  const [allUsers, setAllUsers] = useState<CVSelector[]>([]);
  const [selectorSearchTerm, setSelectorSearchTerm] = useState("");
  const [showSelectorDropdown, setShowSelectorDropdown] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Catch success message from navigation state
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      window.history.replaceState({}, document.title);
      const timer = setTimeout(() => setSuccessMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [location]);

  useEffect(() => {
    if (vacancy?.job_profile_title) {
      navigate(location.pathname, {
        replace: true,
        state: { job_profile_title: vacancy.job_profile_title },
      });
    }
  }, [vacancy?.job_profile_title, navigate, location.pathname]);

  // Fetch all users for CV selector search
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        setIsLoadingUsers(true);
        const response = await api.get("/users");
        const userData = response.data.data || response.data || [];
        const mappedUsers: CVSelector[] = userData.map((user: any) => ({
          id: user.user_id || user.id,
          name: user.name || user.full_name || `${user.first_name} ${user.last_name}`.trim(),
        }));
        setAllUsers(mappedUsers);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    if (isEditMode) {
      fetchAllUsers();
    }
  }, [isEditMode]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
  
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Filter users based on search term
  const filteredUsers = allUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(selectorSearchTerm.toLowerCase()) &&
      !formData.cv_selectors.some((s) => s.id === user.id)
  );

  // Fetch vacancy details and job profile data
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

        let jobProfileTitle = jobData.job_profile_title || "";
        let departmentName = jobData.department_name || "";
        let jobProfileData: JobProfileData | null = null;

        if (jobData.job_profile_id) {
          try {
            const jobProfileResponse = await api.get(`/job-profiles/${jobData.job_profile_id}`);
            const profileData = jobProfileResponse.data.data;

            jobProfileTitle = profileData.job_profile_title || jobProfileTitle;
            departmentName = profileData.department_name || departmentName;

            jobProfileData = {
              carder_amount: profileData.carder_amount || 0,
              no_of_users: profileData.no_of_users || 0,
            };
            setJobProfile(jobProfileData);
          } catch (jobProfileError) {
            console.warn("Could not fetch job profile details:", jobProfileError);
          }
        }

        const cvSelectors: CVSelector[] = (
          jobData.selector_details || jobData.cv_selectors_list || []
        ).map((cv: any) => ({
          id: cv.id || cv.user_id,
          name: cv.name,
        }));

        const interviewProcess = jobData.interview_process || [];

        const vacancyData: VacancyData = {
          vacancy_id: jobData.vacancy_id,
          job_profile_id: jobData.job_profile_id,
          job_profile_title: jobProfileTitle,
          department_name: departmentName,
          count: jobData.count || 0,
          application_count: jobData.application_count || 0,
          max_vacancy_count: jobData.max_vacancy_count || 50,
          status: jobData.status,
          start_date: jobData.start_date,
          end_date: jobData.end_date,
          job_type: jobData.job_type || "",
          work_location_type: jobData.work_location_type || "",
          description: jobData.description || "",
          requirements: jobData.requirements || "",
          additional_details: jobData.additional_details || "",
          selector_details: cvSelectors,
          interview_process: interviewProcess,
        };

        setVacancy(vacancyData);

        const initialFormData = {
          job_profile_title: vacancyData.job_profile_title || "",
          count: vacancyData.count || 0,
          application_count: vacancyData.application_count || 0,
          start_date: vacancyData.start_date || "",
          end_date: vacancyData.end_date || "",
          job_type: vacancyData.job_type || "",
          work_location_type: vacancyData.work_location_type || "",
          description: vacancyData.description || "",
          requirements: vacancyData.requirements || "",
          additional_details: vacancyData.additional_details || "",
          cv_selectors: [...cvSelectors],
          interview_process: [...interviewProcess],
        };

        setFormData(initialFormData);
        setOriginalData({
          cv_selectors: [...cvSelectors],
          interview_process: [...interviewProcess],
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

  // Calculate maximum allowed vacancies
  const getMaxAllowedVacancies = () => {
    if (!jobProfile) return 0;
    return jobProfile.carder_amount - jobProfile.no_of_users;
  };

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

  const handleDateChange = (field: "start_date" | "end_date", value: string) => {
    if (field === "start_date") {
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
  const allowedFeatureIds: string[] = Array.isArray(currentUser?.feature_ids)
    ? currentUser.feature_ids
    : [];

  const hasEditVacancies = allowedFeatureIds.includes("VM005");
  const hasCloseVacancies = allowedFeatureIds.includes("VM006");
  const hasAssignSelectors = allowedFeatureIds.includes("VM007");
  const hasEditUpcomingVacancies = allowedFeatureIds.includes("VM008");
  const hasDeleteUpcomingVacancies = allowedFeatureIds.includes("VM009");

  const handleEditClick = () => setIsEditMode(true);

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setSelectorSearchTerm("");
    setShowSelectorDropdown(false);
    setHasUnsavedChanges(false);

    if (vacancy) {
      setFormData({
        job_profile_title: vacancy.job_profile_title,
        count: vacancy.count || 0,
        application_count: vacancy.application_count || 0,
        start_date: vacancy.start_date || "",
        end_date: vacancy.end_date || "",
        job_type: vacancy.job_type || "",
        work_location_type: vacancy.work_location_type || "",
        description: vacancy.description || "",
        requirements: vacancy.requirements || "",
        additional_details: vacancy.additional_details || "",
        cv_selectors: [...(vacancy.selector_details || [])],
        interview_process: [...(vacancy.interview_process || [])],
      });
    }
  };

  const handleSave = async () => {
    if (!vacancy) return;

    if (!formData.start_date) return alert("Please select a start date.");
    if (!formData.end_date) return alert("Please select an end date.");
    if (formData.end_date < formData.start_date)
      return alert("End date cannot be before start date.");

    if (jobProfile) {
      const maxAllowed = getMaxAllowedVacancies();

      if (formData.count > maxAllowed) {
        return alert(
          `Number of vacancies cannot exceed ${maxAllowed}.\n\n` +
            `Cadre Amount: ${jobProfile.carder_amount}\n` +
            `Current Employees: ${jobProfile.no_of_users}\n` +
            `Available Positions: ${maxAllowed}`
        );
      }

      if (formData.count < 0) {
        return alert("Number of vacancies cannot be negative.");
      }
    }

    setIsSaving(true);
    try {
      const performedByUserId = currentUser?.user_id || currentUser?.id;

      const addedSelectors = formData.cv_selectors
        .filter((selector) => !originalData.cv_selectors.some((orig) => orig.id === selector.id))
        .map((selector) => selector.id);

      const removedSelectors = originalData.cv_selectors
        .filter((selector) => !formData.cv_selectors.some((curr) => curr.id === selector.id))
        .map((selector) => selector.id);

      const allInterviewProcesses = formData.interview_process;

      const updatePayload: any = {
        job_profile_id: vacancy.job_profile_id,
        vacancy_id: vacancy.vacancy_id,
        start_date: formData.start_date,
        count: formData.count,
        end_date: formData.end_date,
        job_type: formData.job_type,
        work_location_type: formData.work_location_type,
        description: formData.description,
        requirements: formData.requirements,
        additional_details: formData.additional_details,
        performedByUserId: performedByUserId,
      };

      if (allInterviewProcesses.length > 0) {
        updatePayload.interview_process = allInterviewProcesses;
      }

      if (addedSelectors.length > 0) {
        updatePayload.added_selectors = addedSelectors;
      }

      if (removedSelectors.length > 0) {
        updatePayload.removed_selectors = removedSelectors;
      }

      console.log("Sending update payload:", updatePayload);

      const response = await api.put(`/vacancy/update`, updatePayload);

      if (response.data.success) {
        const updatedData = response.data.data;

        const updatedSelectors: CVSelector[] = (updatedData.selector_details || []).map((cv: any) => ({
          id: cv.id || cv.user_id,
          name: cv.name,
        }));

        const updatedInterviewProcess = updatedData.interview_process || [];

        const updatedVacancy: VacancyData = {
          ...vacancy,
          count: updatedData.count,
          application_count: updatedData.application_count,
          start_date: updatedData.start_date,
          end_date: updatedData.end_date,
          status: updatedData.status,
          max_vacancy_count: updatedData.max_vacancy_count,
          job_type: updatedData.job_type || formData.job_type,
          work_location_type: updatedData.work_location_type || formData.work_location_type,
          description: updatedData.description || formData.description,
          requirements: updatedData.requirements || formData.requirements,
          additional_details: updatedData.additional_details || formData.additional_details,
          selector_details: updatedSelectors,
          interview_process: updatedInterviewProcess,
        };

        setVacancy(updatedVacancy);

        const newFormData = {
          job_profile_title: updatedVacancy.job_profile_title,
          count: updatedVacancy.count || 0,
          application_count: updatedVacancy.application_count || 0,
          start_date: updatedVacancy.start_date || "",
          end_date: updatedVacancy.end_date || "",
          job_type: updatedVacancy.job_type || "",
          work_location_type: updatedVacancy.work_location_type || "",
          description: updatedVacancy.description || "",
          requirements: updatedVacancy.requirements || "",
          additional_details: updatedVacancy.additional_details || "",
          cv_selectors: [...updatedSelectors],
          interview_process: [...updatedInterviewProcess],
        };

        setFormData(newFormData);

        setOriginalData({
          cv_selectors: [...updatedSelectors],
          interview_process: [...updatedInterviewProcess],
        });

        setIsEditMode(false);
        setSelectorSearchTerm("");
        setShowSelectorDropdown(false);
        setHasUnsavedChanges(false);

        setSuccessMessage("Vacancy updated successfully!");
        setTimeout(() => setSuccessMessage(null), 5000);
      }
    } catch (error: any) {
      console.error("Failed to update vacancy:", error);
      const errorMessage = error.response?.data?.message || "Failed to update vacancy. Please try again.";
      alert(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseClick = () => setIsCloseModalOpen(true);
  const handleCloseModal = () => setIsCloseModalOpen(false);

  const addCVSelectorFromSearch = (user: CVSelector) => {
    setFormData((prev) => ({
      ...prev,
      cv_selectors: [...prev.cv_selectors, user],
    }));
    setSelectorSearchTerm("");
    setShowSelectorDropdown(false);
  };

  const removeCVSelector = (selectorId: number) => {
    setFormData((prev) => ({
      ...prev,
      cv_selectors: prev.cv_selectors.filter((s) => s.id !== selectorId),
    }));
  };

  const addInterviewProcess = () => {
    if (!interviewProcessInput.trim()) return;

    const processes = interviewProcessInput
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0 && !formData.interview_process.includes(p));

    if (processes.length > 0) {
      setFormData((prev) => ({
        ...prev,
        interview_process: [...prev.interview_process, ...processes],
      }));
      setInterviewProcessInput("");
    }
  };

  if (isLoading) return <div className="min-h-screen bg-gray-50 p-6">Loading...</div>;
  if (error || !vacancy) return <div className="min-h-screen bg-gray-50 p-6">Vacancy not found</div>;

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Success Message */}
          {successMessage && (
            <div className="fixed top-0 left-0 right-0 z-50">
              <div
                className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
                style={{ animation: "slideInOut 3s forwards" }}
              >
                <div className="flex-shrink-0">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <span className="text-gray-900 font-medium">{successMessage}</span>
              </div>
            </div>
          )}

          <style>{`
            @keyframes slideInOut {
              0% { transform: translateY(-100%); opacity: 0; }
              10% { transform: translateY(0); opacity: 1; }
              90% { transform: translateY(0); opacity: 1; }
              100% { transform: translateY(-100%); opacity: 0; }
            }
          `}</style>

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
                    {hasEditVacancies && vacancy.status === "Active" && (
                      <button onClick={handleEditClick} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                    )}
                    {hasEditUpcomingVacancies && vacancy.status === "Upcoming" && (
                      <button onClick={handleEditClick} className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                        <Edit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                    )}
                    {hasAssignSelectors && (vacancy.status === "Active" || vacancy.status === "Upcoming") && (
                      <button
                        onClick={() => navigate(`/vacancy/${vacancy.vacancy_id}/assign-selectors`, {
                          state: { vacancy_id: vacancy.vacancy_id, job_profile_id: vacancy.job_profile_id },
                        })}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span>Assign CVs</span>
                      </button>
                    )}
                    {hasCloseVacancies && vacancy.status === "Active" && (
                      <button onClick={handleCloseClick} className="bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 px-2 py-2 flex items-center space-x-2 transition-colors">
                        <span>Close Vacancy</span>
                      </button>
                    )}
                    {hasDeleteUpcomingVacancies && vacancy.status === "Upcoming" && (
                      <button onClick={handleCloseClick} className="bg-white border border-red-200 text-red-500 font-medium rounded-lg hover:bg-red-50 hover:border-red-300 px-2 py-2 flex items-center space-x-2 transition-colors">
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button onClick={handleCancelEdit} className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg border border-gray-300 transition-colors" disabled={isSaving}>
                      Cancel
                    </button>
                    <button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors disabled:bg-blue-400" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
            {/* Job Profile - Always Read-Only */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Job Profile</label>
              <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                {vacancy.job_profile_title}
              </div>
            </div>

            {/* No of Vacancies */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">No of Vacancies</label>
              {isEditMode ? (
                <div>
                  {jobProfile && (
                    <p className="text-xs text-gray-500 mb-1">
                      Maximum allowed: {getMaxAllowedVacancies()} ; (Carder Amount: {jobProfile.carder_amount}, Current Employees: {jobProfile.no_of_users})
                    </p>
                  )}
                  <input
                    type="number"
                    value={formData.count}
                    onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                    placeholder="0"
                    min="0"
                    max={jobProfile ? getMaxAllowedVacancies() : undefined}
                  />
                </div>
              ) : (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                  {vacancy.count}
                </div>
              )}
            </div>

            {/* Application Count */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Application Count</label>
              <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                {formData.application_count}
              </div>
            </div>

            {/* Start Date and End Date - INLINE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">Start Date</label>
                {isEditMode && vacancy.status === "Upcoming" ? (
                  <input
                    type="date"
                    value={formatDateForDateInput(formData.start_date)}
                    onChange={(e) => handleDateChange("start_date", e.target.value)}
                    min={getTodayDate()}
                    className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                  />
                ) : (
                  <div className="relative w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                    {formatDateForInput(vacancy.start_date)}
                    <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">End Date</label>
                {isEditMode ? (
                  <input
                    type="date"
                    value={formatDateForDateInput(formData.end_date)}
                    onChange={(e) => handleDateChange("end_date", e.target.value)}
                    min={formData.start_date || getTodayDate()}
                    disabled={!formData.start_date}
                    className={`w-full px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 ${
                      !formData.start_date ? "border-gray-300 bg-white cursor-not-allowed" : "border-blue-300"
                    }`}
                  />
                ) : (
                  <div className="relative w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 cursor-not-allowed">
                    {formatDateForInput(vacancy.end_date)}
                    <Calendar className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            {/* CV Selectors */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">CV Selectors</label>
              {isEditMode ? (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="relative mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        value={selectorSearchTerm}
                        onChange={(e) => {
                          setSelectorSearchTerm(e.target.value);
                          setShowSelectorDropdown(true);
                        }}
                        onFocus={() => setShowSelectorDropdown(true)}
                        placeholder="Search users to add as CV selectors..."
                        className="w-full pl-10 pr-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                      />
                    </div>

                    {showSelectorDropdown && selectorSearchTerm && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {isLoadingUsers ? (
                          <div className="px-4 py-3 text-sm text-gray-500">Loading users...</div>
                        ) : filteredUsers.length > 0 ? (
                          filteredUsers.map((user) => (
                            <div
                              key={user.id}
                              onClick={() => addCVSelectorFromSearch(user)}
                              className="px-4 py-2 hover:bg-blue-50 cursor-pointer flex items-center justify-between"
                            >
                              <span className="text-gray-900">{user.name}</span>
                              <Plus className="w-4 h-4 text-blue-600" />
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-gray-500">No users found</div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    {formData.cv_selectors.length > 0 ? (
                      formData.cv_selectors.map((selector) => (
                        <div key={selector.id} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" checked readOnly className="w-4 h-4 accent-blue-600 border-gray-300 rounded" />
                            <span className="text-gray-900">{selector.name}</span>
                          </div>
                          <button onClick={() => removeCVSelector(selector.id)} className="text-red-600 hover:text-red-700">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No CV selectors assigned. Search and add users above.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border border-gray-300 rounded-lg p-4">
                  <div className="space-y-2">
                    {formData.cv_selectors.length > 0 ? (
                      formData.cv_selectors.map((selector) => (
                        <label key={selector.id} className="flex items-center space-x-2">
                          <input type="checkbox" checked disabled className="w-4 h-4 accent-blue-600 border-gray-300 rounded" />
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
                      value={interviewProcessInput}
                      onChange={(e) => setInterviewProcessInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addInterviewProcess()}
                      placeholder="Enter Interview Process and press +"
                      className="flex-1 px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                    />
                    <button onClick={addInterviewProcess} className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 border border-gray-300">
                      +
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.interview_process.map((process) => (
                      <label key={process} className="flex items-center justify-between space-x-2">
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" checked readOnly className="w-4 h-4 accent-blue-600 border-gray-300 rounded" />
                          <span className="text-gray-900">{process}</span>
                        </div>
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
                          <input type="checkbox" checked disabled className="w-4 h-4 accent-blue-600 border-gray-300 rounded" />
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

            {/* Career Page Section */}
            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Add to Career Page (Optional)</h2>
                <p className="text-gray-600 text-sm">
                  Would you like to add this vacancy to your career page? Fill in the details below or skip this step.
                </p>
              </div>

              <div className="space-y-4">
                {/* Job Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                  {isEditMode ? (
                    <textarea
                      value={formData.job_type}
                      onChange={(e) => setFormData((prev) => ({ ...prev, job_type: e.target.value }))}
                      rows={1}
                      placeholder="Full-time, Part-time, ..."
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 min-h-[42px]">
                      {formData.job_type || <span className="text-gray-400">Not specified</span>}
                    </div>
                  )}
                </div>

                {/* Work Location Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Work Location Type</label>
                  {isEditMode ? (
                    <textarea
                      value={formData.work_location_type}
                      onChange={(e) => setFormData((prev) => ({ ...prev, work_location_type: e.target.value }))}
                      rows={1}
                      placeholder="Onsite / Hybrid / ..."
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  ) : (
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 min-h-[42px]">
                      {formData.work_location_type || <span className="text-gray-400">Not specified</span>}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  {isEditMode ? (
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      rows={4}
                      placeholder="Enter job description"
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    />
                  ) : (
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 min-h-[100px] whitespace-pre-wrap">
                      {formData.description || <span className="text-gray-400">Not specified</span>}
                    </div>
                  )}
                </div>

                {/* Requirements */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                  {isEditMode ? (
                    <textarea
                      value={formData.requirements}
                      onChange={(e) => setFormData((prev) => ({ ...prev, requirements: e.target.value }))}
                      rows={4}
                      placeholder="Enter job requirements"
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    />
                  ) : (
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 min-h-[100px] whitespace-pre-wrap">
                      {formData.requirements || <span className="text-gray-400">Not specified</span>}
                    </div>
                  )}
                </div>

                {/* Additional Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Details</label>
                  {isEditMode ? (
                    <textarea
                      value={formData.additional_details}
                      onChange={(e) => setFormData((prev) => ({ ...prev, additional_details: e.target.value }))}
                      rows={4}
                      placeholder="Enter additional details (optional)"
                      className="w-full px-4 py-2 border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    />
                  ) : (
                    <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 min-h-[100px] whitespace-pre-wrap">
                      {formData.additional_details || <span className="text-gray-400">Not specified</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CloseVacancyModal
        isOpen={isCloseModalOpen}
        onClose={handleCloseModal}
        vacancyId={vacancy.vacancy_id}
        vacancyTitle={vacancy.job_profile_title}
        onSuccess={() =>
          navigate("/vacancy", {
            state: { message: "Vacancy successfully removed.", type: "success" },
          })
        }
        status={"Active"}
      />
    </>
  );
};

export default VacancyDetailsPage;