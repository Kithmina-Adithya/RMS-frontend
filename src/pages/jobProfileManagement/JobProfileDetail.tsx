import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";
import ApproveRejectJobProfile from "./approveRejectJobProfile";
import ActivateDeactivateJobProfile from "./activateDeactivateJobProfile";
import DeleteJobProfile from "./deleteJobProfile";
import { Edit, X } from "lucide-react";

type JobProfile = {
  job_profile_id: number;
  job_title: string;
  department_id: number;
  department_name: string;
  career_account?: number;
  no_of_users?: number;
  reporting_job_role?: string;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  is_approved: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type Department = {
  id: number;
  name: string;
};

type ReportingRole = {
  id: number;
  name: string;
};

const JobProfileDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedJob, setEditedJob] = useState<JobProfile | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [reportingRoles, setReportingRoles] = useState<ReportingRole[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [minimumCarderAmount, setMinimumCarderAmount] = useState(0);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasEditJobProfile = allowedFeatureIds.includes("JP005");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/job-profiles/${id}`);
        if (response.data.success) {
          setJob(response.data.data);
          setEditedJob(response.data.data);
          // Calculate minimum carder amount for active profiles
          if (response.data.data.is_approved && response.data.data.is_active) {
            // This would typically come from an API call to get current users + active vacancies
            // For now, using no_of_users as minimum
            setMinimumCarderAmount(response.data.data.no_of_users || 0);
          }
        } else {
          console.error("Failed to fetch job profile:", response.data.message);
        }
      } catch (error) {
        console.error("API Error:", error);
      }
    };

    const fetchDepartments = async () => {
      try {
        const response = await api.get("/departments");
        if (response.data.success) {
          setDepartments(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch departments:", error);
      }
    };

    const fetchReportingRoles = async () => {
      try {
        const response = await api.get("/reporting-roles");
        if (response.data.success) {
          setReportingRoles(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch reporting roles:", error);
      }
    };

    if (id) {
      fetchJob();
      fetchDepartments();
      fetchReportingRoles();
    }
  }, [id]);

  if (!job) {
    return <div className="p-6">Job profile not found.</div>;
  }

  const isPending = !job.is_approved;
  const isActive = job.is_approved && job.is_active;
  const isInactive = job.is_approved && !job.is_active;

  const handleEdit = () => {
    setIsEditing(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedJob(job); // Reset to original values
    setErrorMessage("");
  };

  const handleInputChange = (
    field: keyof JobProfile,
    value: string | number
  ) => {
    if (editedJob) {
      setEditedJob({
        ...editedJob,
        [field]: value,
      });
    }
  };

  const validateForm = () => {
    if (!editedJob) return false;

    // For pending profiles, check all mandatory fields
    if (isPending) {
      if (!editedJob.job_title?.trim()) {
        setErrorMessage("Please complete all mandatory fields.");
        return false;
      }
      if (!editedJob.career_account || editedJob.career_account <= 0) {
        setErrorMessage("Please enter a valid carder amount.");
        return false;
      }
    }

    // For active profiles, check carder amount minimum
    if (isActive) {
      if (
        editedJob.career_account &&
        editedJob.career_account < minimumCarderAmount
      ) {
        setErrorMessage(
          "Sorry, you can't enter the Carder Amount lower than Minimum Carder Amount."
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    setErrorMessage("");
    if (!validateForm()) return;
    setShowConfirmation(true);
  };

  const confirmSubmit = async () => {
    if (!editedJob) return;

    setIsLoading(true);
    setShowConfirmation(false);

    try {
      const response = await api.put(`/job-profiles/${id}`, editedJob);
      if (response.data.success) {
        setJob(editedJob);
        setIsEditing(false);
        setSuccessMessage("Job Profile successfully updated.");
        setTimeout(() => setSuccessMessage(""), 5000);
      } else {
        setErrorMessage(
          response.data.message ||
            "Something went wrong. Please try again later."
        );
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        setErrorMessage(
          error.response.data.message ||
            "Please check your input and try again."
        );
      } else {
        setErrorMessage("Something went wrong. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubmit = () => {
    setShowConfirmation(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {errorMessage}
          </div>
        )}

        {/* Header Row */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {job.job_title}
            </h1>
            <p className="text-gray-900">{job.department_name}</p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Edit/Save/Cancel buttons */}

            {/* Other action buttons */}
            {isPending && <ApproveRejectJobProfile />}
            {isPending && <DeleteJobProfile />}
            {(isActive || isInactive) && <ActivateDeactivateJobProfile />}

            {hasEditJobProfile && (isActive || isPending) && (
              <>
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="px-8 py-2 flex items-center gap-2 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
                  >
                    <Edit className="w-4 h-4" /> <span> Edit </span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="px-6 py-2 flex items-center gap-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      <span>{isLoading ? "Saving..." : "Save"}</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="px-6 py-2 flex items-center gap-2 bg-gray-500 text-white font-medium rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
                    >
                      <X className="w-4 h-4" /> <span>Cancel</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Information Section */}
        <div className="bg-white rounded-lg border border-gray-300 mb-6">
          <div className="p-4">
            <div className="grid grid-cols-1 gap-4">
              {/* Job Profile Title */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">
                  Job Profile Title
                </h3>
                <input
                  type="text"
                  value={isEditing ? editedJob?.job_title || "" : job.job_title}
                  onChange={(e) =>
                    handleInputChange("job_title", e.target.value)
                  }
                  readOnly={!isEditing || isActive} // Only editable for pending profiles
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                    isEditing && isPending
                      ? "bg-white text-gray-900 focus:outline-none focus:border-blue-500 "
                      : "bg-white text-gray-900 focus:outline-none focus:border-gray-300 hover:border-gray-300 cursor-not-allowed"
                  }`}
                />
              </div>

              {/* Department */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">
                  Department
                </h3>
                {isEditing && isPending ? (
                  <select
                    value={editedJob?.department_id || ""}
                    onChange={(e) => {
                      const deptId = parseInt(e.target.value);
                      const deptName =
                        departments.find((d) => d.id === deptId)?.name || "";
                      handleInputChange("department_id", deptId);
                      handleInputChange("department_name", deptName);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={job.department_name}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-gray-300 hover:border-gray-300 cursor-not-allowed"
                  />
                )}
              </div>

              {/* Carder Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Carder Amount
                  {isActive && isEditing && (
                    <span className="text-xs text-gray-500 ml-2">
                      (Minimum: {minimumCarderAmount})
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  value={
                    isEditing
                      ? editedJob?.career_account || ""
                      : job.career_account || "100"
                  }
                  onChange={(e) =>
                    handleInputChange(
                      "career_account",
                      parseInt(e.target.value)
                    )
                  }
                  readOnly={!isEditing}
                  min={isActive ? minimumCarderAmount : 1}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md ${
                    isEditing
                      ? "bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      : "bg-white text-gray-900 focus:outline-none focus:border-gray-300 hover:border-gray-300 cursor-not-allowed "
                  }`}
                />
              </div>

              {/* Reporting Job Role */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">
                  Reporting Job Role
                </h3>
                {isEditing ? (
                  <select
                    value={editedJob?.reporting_job_role || ""}
                    onChange={(e) =>
                      handleInputChange("reporting_job_role", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Select Reporting Role</option>
                    {reportingRoles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={job.reporting_job_role || "HR Head"}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-gray-300 hover:border-gray-300 cursor-not-allowed "
                  />
                )}
              </div>

              {/* Additional fields for pending profiles only */}
              {isPending && isEditing && (
                <>
                  {/* Skills */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">
                      Skills
                    </h3>
                    <textarea
                      value={editedJob?.skills || ""}
                      onChange={(e) =>
                        handleInputChange("skills", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                  </div>

                  {/* Knowledge */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">
                      Knowledge
                    </h3>
                    <textarea
                      value={editedJob?.knowledge || ""}
                      onChange={(e) =>
                        handleInputChange("knowledge", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                  </div>

                  {/* Experience */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">
                      Experience
                    </h3>
                    <textarea
                      value={editedJob?.experience || ""}
                      onChange={(e) =>
                        handleInputChange("experience", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                  </div>

                  {/* Values */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">
                      Values
                    </h3>
                    <textarea
                      value={editedJob?.values || ""}
                      onChange={(e) =>
                        handleInputChange("values", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                  </div>

                  {/* Certifications */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">
                      Certifications
                    </h3>
                    <textarea
                      value={editedJob?.certifications || ""}
                      onChange={(e) =>
                        handleInputChange("certifications", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Read-only sections for non-editing mode or active profiles */}
        {(!isEditing || isActive) && (
          <div className="bg-white rounded-lg border border-gray-300 mb-4 cursor-not-allowed">
            {job.knowledge && (
              <div className="p-4 border-b border-gray-200 pb-3">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Knowledge
                </h2>
                <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {job.knowledge}
                  </p>
                </div>
              </div>
            )}

            {job.skills && (
              <div className="p-4 border-b border-gray-200 pb-3">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Skills
                </h2>
                <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {job.skills}
                  </p>
                </div>
              </div>
            )}

            {job.values && (
              <div className="p-4 border-b border-gray-200 pb-3">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Values
                </h2>
                <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {job.values}
                  </p>
                </div>
              </div>
            )}

            {job.experience && (
              <div className="p-4 border-b border-gray-200 pb-3">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Experience
                </h2>
                <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {job.experience}
                  </p>
                </div>
              </div>
            )}

            {job.certifications && (
              <div className="p-4 border-b border-gray-200 pb-3">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Certifications
                </h2>
                <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                  <p className="text-gray-700 leading-relaxed text-sm">
                    {job.certifications}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 flex items-center justify-center bg-blue-100/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <div className="flex flex-col items-center text-center">
              <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
                <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
                  <span className="text-yellow-500 text-2xl font-semibold">
                    !
                  </span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Are you sure?
                </h3>
                <p className="text-gray-600 mb-6">
                  {isPending
                    ? "Are you sure you want to update this job profile? Pending profiles will require approval before becoming active."
                    : "Are you sure you want to update this job profile?"}
                </p>
              </div>
            </div>
            <div className="flex gap-3 w-full">
              <button
                onClick={cancelSubmit}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                No
              </button>
              <button
                onClick={confirmSubmit}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobProfileDetails;
