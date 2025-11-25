import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Search, Plus } from "lucide-react";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";
import { authService } from "../../services/auth";

interface VacancyFormData {
  jobProfileId: number;
  numberOfVacancies: number;
  startDate: string;
  endDate: string;
  cvSelectors: number[];
  interviewProcesses: string[];
}

interface CareerPageData {
  job_type: string;
  work_location_type: string;
  description: string;
  requirements: string;
  additional_details: string;
}

interface JobProfile {
  job_profile_id: number;
  job_profile_title: string;
  has_vacancies: boolean;
  status?: string;
  carder_amount: number;
  no_of_users: number;
  department_name: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role_name: string;
  department_name: string;
}

const AddVacancyPage: React.FC = () => {
  const navigate = useNavigate();
  const { setHasUnsavedChanges } = useUnsavedChangesContext();

  const [formData, setFormData] = useState<VacancyFormData>({
    jobProfileId: 0,
    numberOfVacancies: 0,
    startDate: "",
    endDate: "",
    cvSelectors: [],
    interviewProcesses: [],
  });

  const [careerPageData, setCareerPageData] = useState<CareerPageData>({
    job_type: "",
    work_location_type: "",
    description: "",
    requirements: "",
    additional_details: "",
  });

  // store the initial empty state for comparison
  const initialFormState: VacancyFormData = {
    jobProfileId: 0,
    numberOfVacancies: 0,
    startDate: "",
    endDate: "",
    cvSelectors: [],
    interviewProcesses: [],
  };

  // detect unsaved changes
  useEffect(() => {
    const hasChanges =
      JSON.stringify(formData) !== JSON.stringify(initialFormState);
    setHasUnsavedChanges(hasChanges);
  }, [formData, setHasUnsavedChanges]);

  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [newInterviewProcess, setNewInterviewProcess] = useState("");

  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasAddVacancies = allowedFeatureIds.includes("VM004");

  const [jobProfileSearch, setJobProfileSearch] = useState("");
  const [cvSelectorSearch, setCvSelectorSearch] = useState("");
  const today = new Date().toISOString().split("T")[0];
  const [selectedJobProfile, setSelectedJobProfile] =
    useState<JobProfile | null>(null);

  // Fetch job profiles with has_vacancies: false
  const fetchJobProfiles = async () => {
    try {
      setLoadingProfiles(true);
      const token = localStorage.getItem("authToken");
      const res = await api.get("/job-profiles/vacancy", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        const filtered = res.data.data.filter(
          (profile: JobProfile) =>
            profile.has_vacancies === false && profile.status !== "Deleted"
        );
        setJobProfiles(filtered);
      }
    } catch (err) {
      console.error("Error fetching job profiles:", err);
    } finally {
      setLoadingProfiles(false);
    }
  };

  // Fetch all users (CV selectors)
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem("authToken");
      const res = await api.get("/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        const activeUsers = res.data.data.filter((u: User) => u.is_active);
        setUsers(activeUsers);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchJobProfiles();
    fetchUsers();
  }, []);

  const filteredJobProfiles = jobProfiles.filter((profile) =>
    profile.job_profile_title
      .toLowerCase()
      .includes(jobProfileSearch.toLowerCase())
  );

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(cvSelectorSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(cvSelectorSearch.toLowerCase())
  );

  const handleCvSelectorToggle = (userId: number) => {
    setFormData((prev) => ({
      ...prev,
      cvSelectors: prev.cvSelectors.includes(userId)
        ? prev.cvSelectors.filter((id) => id !== userId)
        : [...prev.cvSelectors, userId],
    }));
  };

  const getMaxAllowedVacancies = () => {
    if (!selectedJobProfile) return 0;
    return selectedJobProfile.carder_amount - selectedJobProfile.no_of_users;
  };

  // Handle submit - send POST to /vacancy/create
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setErrorMessage("No logged-in user found");
      setTimeout(() => setErrorMessage(null), 3000);
      return;
    }

    const { id: performedByUserId } = JSON.parse(storedUser);

    const payload = {
      job_profile_id: formData.jobProfileId,
      count: formData.numberOfVacancies,
      start_date: formData.startDate,
      end_date: formData.endDate,
      cv_selectors: formData.cvSelectors,
      interview_process: formData.interviewProcesses,
      job_type: careerPageData.job_type,
      work_location_type: careerPageData.work_location_type,
      description: careerPageData.description,
      requirements: careerPageData.requirements,
      additional_details: careerPageData.additional_details,
      performedByUserId,
    };

    if (selectedJobProfile) {
      const maxAllowed = getMaxAllowedVacancies();
      if (formData.numberOfVacancies > maxAllowed) {
        setErrorMessage(`Number of vacancies cannot exceed ${maxAllowed}.`);
        setTimeout(() => setErrorMessage(null), 3000);
        return;
      }
    }

    try {
      const token = localStorage.getItem("authToken");
      const res = await api.post("/vacancy/create", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setHasUnsavedChanges(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          navigate(-1);
        }, 1500);
      } else {
        setErrorMessage(res.data.message || "Failed to create vacancy");
        setTimeout(() => setErrorMessage(null), 3000);
      }
    } catch (err) {
      console.error("Error creating vacancy:", err);
      setErrorMessage("Something went wrong while creating the vacancy");
      setTimeout(() => setErrorMessage(null), 3000);
    }
  };

  const handleCancel = () => {
    setHasUnsavedChanges(false);
    navigate(-1);
  };

  useEffect(() => {
    return () => {
      setHasUnsavedChanges(false);
    };
  }, [setHasUnsavedChanges]);

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Success Notification */}
      {showSuccess && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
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
            </div>
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">
                Vacancy created successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11h2v4h-2V7zm0 6h2v2h-2v-2z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Slide animation */}
      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Vacancy</h1>
        <p className="text-gray-600">
          Create a new vacancy by filling out the details below.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job Profile */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Profile <span className="text-red-500">*</span>
            </label>

            {loadingProfiles ? (
              <p className="text-gray-500 text-sm">Loading job profiles...</p>
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search by Job Profile"
                    value={jobProfileSearch}
                    onChange={(e) => setJobProfileSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                {jobProfileSearch && !formData.jobProfileId && (
                  <div className="mt-1 max-h-40 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                    {filteredJobProfiles.length > 0 ? (
                      filteredJobProfiles.map((profile) => (
                        <div
                          key={profile.job_profile_id}
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              jobProfileId: profile.job_profile_id,
                            }));
                            setJobProfileSearch(profile.job_profile_title);
                            setSelectedJobProfile(profile);
                          }}
                          className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 flex flex-col"
                        >
                          <span className="font-medium text-gray-800">
                            {profile.job_profile_title}
                          </span>
                          <span className="text-xs text-gray-500">
                            Department: {profile.department_name}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-gray-500 text-sm">
                        No matching job profiles
                      </div>
                    )}
                  </div>
                )}
              </>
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
              onChange={(e) => {
                const value = parseInt(e.target.value) || 0;
                if (selectedJobProfile) {
                  const maxAllowed = getMaxAllowedVacancies();
                  if (value > maxAllowed) {
                    alert(`Number of vacancies cannot exceed ${maxAllowed}.`);
                    return;
                  }
                }
                setFormData((prev) => ({
                  ...prev,
                  numberOfVacancies: value,
                }));
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              min="1"
            />

            {selectedJobProfile && (
              <p className="text-xs text-gray-500 mt-1">
                Maximum allowed: {getMaxAllowedVacancies()} &nbsp; (Carder
                Amount: {selectedJobProfile.carder_amount}, Current Employees:{" "}
                {selectedJobProfile.no_of_users})
              </p>
            )}
          </div>

          {/* Start Date & End Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                min={today}
              />
            </div>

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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                min={formData.startDate}
                disabled={!formData.startDate}
              />
            </div>
          </div>

          {/* CV Selectors */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CV Selectors <span className="text-red-500">*</span>
            </label>

            {loadingUsers ? (
              <p className="text-gray-500 text-sm">Loading users...</p>
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search by Name or Email"
                    value={cvSelectorSearch}
                    onChange={(e) => setCvSelectorSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {cvSelectorSearch && (
                  <div className="mt-1 max-h-40 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-sm">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <div
                          key={user.id}
                          onClick={() => handleCvSelectorToggle(user.id)}
                          className={`px-3 py-2 hover:bg-gray-50 cursor-pointer flex items-center justify-between ${
                            formData.cvSelectors.includes(user.id)
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >
                          <div>
                            <p className="text-gray-900 font-medium">
                              {user.name}
                            </p>
                            <p className="text-gray-500 text-xs">
                              {user.email} — {user.department_name}
                            </p>
                          </div>
                          {formData.cvSelectors.includes(user.id) && (
                            <X className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-gray-500 text-sm">
                        No matching users
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {formData.cvSelectors.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">Selected:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.cvSelectors.map((id) => {
                    const user = users.find((u) => u.id === id);
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {user ? user.name : id}
                        <button
                          type="button"
                          onClick={() => handleCvSelectorToggle(id)}
                          className="ml-1 text-blue-600 hover:text-blue-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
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
                value={newInterviewProcess}
                onChange={(e) => setNewInterviewProcess(e.target.value)}
                className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (newInterviewProcess.trim() !== "") {
                    setFormData((prev) => ({
                      ...prev,
                      interviewProcesses: [
                        ...prev.interviewProcesses,
                        newInterviewProcess.trim(),
                      ],
                    }));
                    setNewInterviewProcess("");
                  }
                }}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-800"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {formData.interviewProcesses.length > 0 && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 mb-2">Added Processes:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.interviewProcesses.map((process, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800"
                    >
                      {process}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            interviewProcesses: prev.interviewProcesses.filter(
                              (_, i) => i !== index
                            ),
                          }))
                        }
                        className="ml-1 text-green-600 hover:text-green-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Career Page Form Section */}
          {hasAddVacancies && (
            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  Add to Career Page (Optional)
                </h2>
                <p className="text-gray-600 text-sm">
                  Would you like to add this vacancy to your career page? Fill
                  in the details below or skip this step.
                </p>
              </div>

              <div className="space-y-4">
                {/* Job Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Type
                  </label>
                  <textarea
                    value={careerPageData.job_type}
                    onChange={(e) =>
                      setCareerPageData((prev) => ({
                        ...prev,
                        job_type: e.target.value,
                      }))
                    }
                    rows={1}
                    placeholder="Full-time, Part-time, ..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Work Location Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Work Location Type
                  </label>
                  <textarea
                    value={careerPageData.work_location_type}
                    onChange={(e) =>
                      setCareerPageData((prev) => ({
                        ...prev,
                        work_location_type: e.target.value,
                      }))
                    }
                    rows={1}
                    placeholder="Onsite / Hybrid / ..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={careerPageData.description}
                    onChange={(e) =>
                      setCareerPageData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Enter job description"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Requirements */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Requirements
                  </label>
                  <textarea
                    value={careerPageData.requirements}
                    onChange={(e) =>
                      setCareerPageData((prev) => ({
                        ...prev,
                        requirements: e.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Enter job requirements"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Additional Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Details
                  </label>
                  <textarea
                    value={careerPageData.additional_details}
                    onChange={(e) =>
                      setCareerPageData((prev) => ({
                        ...prev,
                        additional_details: e.target.value,
                      }))
                    }
                    rows={4}
                    placeholder="Enter additional details (optional)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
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
