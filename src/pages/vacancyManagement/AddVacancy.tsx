import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Search } from "lucide-react";
import api from "../../services/api";

interface VacancyFormData {
  jobProfileId: number;
  numberOfVacancies: number;
  startDate: string;
  endDate: string;
  cvSelectors: number[];
  interviewProcess: string;
}

interface JobProfile {
  job_profile_id: number;
  job_profile_title: string;
  has_vacancies: boolean;
  status?: string;
  carder_amount: number;
  no_of_users: number;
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

  const [formData, setFormData] = useState<VacancyFormData>({
    jobProfileId: 0,
    numberOfVacancies: 0,
    startDate: "",
    endDate: "",
    cvSelectors: [],
    interviewProcess: "",
  });

  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [jobProfileSearch, setJobProfileSearch] = useState("");
  const [cvSelectorSearch, setCvSelectorSearch] = useState("");
  // Inside your component, before the return:
  const today = new Date().toISOString().split("T")[0];
  const [selectedJobProfile, setSelectedJobProfile] =
    useState<JobProfile | null>(null);

  // ✅ Fetch job profiles with has_vacancies: false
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

  // ✅ Fetch all users (CV selectors)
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

  // ✅ Handle submit - send POST to /vacancy/create
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("No logged-in user found");
      return;
    }

    const { id: performedByUserId } = JSON.parse(storedUser);

    const payload = {
      job_profile_id: formData.jobProfileId,
      count: formData.numberOfVacancies,
      start_date: formData.startDate,
      end_date: formData.endDate,
      cv_selectors: formData.cvSelectors,
      interview_process: formData.interviewProcess
        ? [formData.interviewProcess]
        : [],
      performedByUserId,
    };
    if (selectedJobProfile) {
      const maxAllowed = getMaxAllowedVacancies();
      if (formData.numberOfVacancies > maxAllowed) {
        return alert(
          `Number of vacancies cannot exceed ${maxAllowed}.\n\n` +
            `Cadre Amount: ${selectedJobProfile.carder_amount}\n` +
            `Current Employees: ${selectedJobProfile.no_of_users}\n` +
            `Available Positions: ${maxAllowed}`
        );
      }

      if (formData.numberOfVacancies < 0) {
        return alert("Number of vacancies cannot be negative.");
      }
    }

    try {
      const token = localStorage.getItem("authToken");
      const res = await api.post("/vacancy/create", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        alert("Vacancy created successfully!");
        navigate(-1);
      } else {
        alert("Failed to create vacancy: " + res.data.message);
      }
    } catch (err) {
      console.error("Error creating vacancy:", err);
      alert("Something went wrong while creating the vacancy");
    }
  };

  const handleCancel = () => navigate(-1);

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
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

                {jobProfileSearch && (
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
                          className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          {profile.job_profile_title}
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              min={today}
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
              min={formData.startDate}
              disabled={!formData.startDate}
            />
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
                              {user.email} — {user.role_name}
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
              className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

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
