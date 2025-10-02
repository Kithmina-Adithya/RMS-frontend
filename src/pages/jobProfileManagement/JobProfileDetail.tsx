import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";
import ApproveRejectJobProfile from "./approveRejectJobProfile";
import ActivateDeactivateJobProfile from "./activateDeactivateJobProfile";
import DeleteJobProfile from "./deleteJobProfile";
import { Edit } from "lucide-react";

type JobProfile = {
  job_profile_id: number;
  job_profile_title: string;
  department_id: number;
  department_name: string;
  carder_amount?: number;
  no_of_users?: number;
  reporting_job_role?: string;
  reporting_job_id?: number;
  skills?: string;
  values?: string;
  knowledge?: string;
  experience?: string;
  certifications?: string;
  status?: string; // "Pending", "Active", "Inactive"
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
};

type Department = {
  id: number;
  department_name: string;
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
    if (!id) return;

    const fetchJob = async () => {
      try {
        const response = await api.get(`/job-profiles/${id}`);
if (response.data.success) {
  const jobData = response.data.data;

  // Ensure department_id exists
  if (!jobData.department_id && jobData.department_name) {
    const dept = departments.find(d => d.department_name === jobData.department_name);
    if (dept) jobData.department_id = dept.id;
  }

  setJob(jobData);
  setEditedJob({ ...jobData }); // copy to avoid mutating state directly


          if (jobData.status === "Active") {
            setMinimumCarderAmount(jobData.no_of_users || 0);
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
        if (response.data.success) setDepartments(response.data.data);
      } catch (error) {
        console.error("Failed to fetch departments:", error);
      }
    };

    const fetchReportingRoles = async () => {
      try {
        const response = await api.get("/job-profiles");
        if (response.data.success) {
          const activeJobs = response.data.data.filter(
            (job: any) => job.status === "Active"
          );

          setReportingRoles(
            activeJobs.map((job: any) => ({
              id: job.job_profile_id,
              name: job.job_profile_title,
            }))
          );
        }
      } catch (error) {
        console.error("Failed to fetch reporting roles:", error);
      }
    };

    fetchJob();
    fetchDepartments();
    fetchReportingRoles();
  }, [id]);

  if (!job) return <div className="p-6">Job profile not found.</div>;

  const isPending = job.status === "Pending";
  const isActive = job.status === "Active";
  const isInactive = job.status === "Inactive";

  const handleEdit = () => {
    setIsEditing(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedJob(job);
    setErrorMessage("");
  };

  const handleInputChange = (
    field: keyof JobProfile,
    value: string | number
  ) => {
    if (!editedJob) return;
    setEditedJob({ ...editedJob, [field]: value });
  };

  const validateForm = () => {
    if (!editedJob) return false;

    if (isPending) {
      if (!editedJob.job_profile_title?.trim()) {
        setErrorMessage("Please complete all mandatory fields.");
        return false;
      }
      if (!editedJob.carder_amount || editedJob.carder_amount <= 0) {
        setErrorMessage("Please enter a valid carder amount.");
        return false;
      }
    }

    if (isActive) {
      if (
        editedJob.carder_amount &&
        editedJob.carder_amount < minimumCarderAmount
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
      const token = authService.getToken();

      // Get performedByUserId from logged-in user
      const loggedUserString = localStorage.getItem("user");
      if (!loggedUserString) {
        setErrorMessage("User not found.");
        setIsLoading(false);
        return;
      }
      const loggedUser = JSON.parse(loggedUserString);
      const performedByUserId = loggedUser.id;

      let payload: any;
      let response;

      if (isPending) {
        // For pending: remove read-only fields
        

        const payload = {
        job_profile_id: editedJob.job_profile_id,
        job_profile_title: editedJob.job_profile_title,
        department_id: Number(editedJob.department_id),
        carder_amount: Number(editedJob.carder_amount),
        reporting_job_id: editedJob.reporting_job_id ? Number(editedJob.reporting_job_id) : null,
        skills: editedJob.skills || "",
        values: editedJob.values || "",
        knowledge: editedJob.knowledge || "",
        experience: editedJob.experience || "",
        certifications: editedJob.certifications || "",
        performedByUserId
      };

      const res = await api.put(`/job-profiles/pending/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setJob(res.data.data);
        setIsEditing(false);
        setSuccessMessage("Job Profile successfully updated.");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(res.data.message || "Update failed.");
      }
   
      } else if (isActive) {
        // For active: only send job_profile_id, carder_amount, reporting_job_id
        payload = {
          job_profile_id: editedJob.job_profile_id,
          carder_amount: editedJob.carder_amount,
          reporting_job_id: editedJob.reporting_job_id,
          performedByUserId,
        };

        response = await api.put(`/job-profiles/update`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      if (response?.data?.success) {
        setJob(response.data.data || editedJob);
        setIsEditing(false);
        setSuccessMessage("Job Profile successfully updated.");
        setTimeout(() => {
          setSuccessMessage("");
          window.location.reload();
        }, 3000);
      } else {
        setErrorMessage(
          response?.data?.message || "Something went wrong. Please try again."
        );
      }
    } catch (error: any) {
      setErrorMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubmit = () => setShowConfirmation(false);

  // Determine if field is editable based on status
  const isFieldEditable = (field: string) => {
    if (!isEditing) return false;

    if (isPending) {
      // Pending: can edit all fields except read-only ones
      return ![
        "department_name",
        "no_of_users",
        "created_at",
        "updated_at",
      ].includes(field);
    }

    if (isActive) {
      // Active: can only edit carder_amount/career_account and reporting_job_id/reporting_job_role
      return [
        "carder_amount",
        "career_account",
        "reporting_job_id",
        "reporting_job_role",
      ].includes(field);
    }

    return false;
  };

  console.log("Current job status:", job.status);
  console.log("Is editing:", isEditing);
  console.log("Is active:", isActive);
  console.log("Can edit carder_amount:", isFieldEditable("carder_amount"));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Messages */}
        {successMessage && (
          <div className="fixed top-0 left-0 right-0 z-50">
            <div
              className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
              style={{ animation: "slideInOut 3s forwards" }}
            >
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
              <span className="text-gray-900 font-medium">
                {successMessage}
              </span>
            </div>
          </div>
        )}

        {/* Animation CSS */}
        <style>{`
          @keyframes slideInOut {
            0% { transform: translateY(-100%); opacity: 0; }
            10% { transform: translateY(0); opacity: 1; }
            90% { transform: translateY(0); opacity: 1; }
            100% { transform: translateY(-100%); opacity: 0; }
          }
        `}</style>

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
                <p className="text-red-800 font-medium text-sm">
                  {errorMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {job.job_profile_title}
            </h1>
            <p className="text-gray-900">{job.department_name}</p>
          </div>

          <div className="flex items-center space-x-3">
            {isPending && <ApproveRejectJobProfile />}
            {isPending && <DeleteJobProfile />}
            {(isActive || isInactive) && <ActivateDeactivateJobProfile />}

            {/* Only show Edit button for Active or Pending status */}
            {hasEditJobProfile &&
              (isActive || isPending) &&
              (!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="px-8 py-2 flex items-center gap-2 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
                >
                  <Edit className="w-4 h-4" /> Edit
                </button>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors disabled:bg-blue-400"
                  >
                    {isLoading ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={isLoading}
                    className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg border border-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-lg border border-gray-300 mb-6 p-4 grid grid-cols-1 gap-4">
          {/* Job Profile Title */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Job Profile Title
            </h3>
            <input
              type="text"
              value={
                isEditing
                  ? editedJob?.job_profile_title || ""
                  : job.job_profile_title
              }
              onChange={(e) =>
                handleInputChange("job_profile_title", e.target.value)
              }
              readOnly={!isFieldEditable("job_profile_title")}
              className={`w-full px-3 py-2 border rounded-md ${
                isFieldEditable("job_profile_title")
                  ? "border-blue-300 bg-white focus:outline-none focus:border-blue-500"
                  : "border-gray-300 bg-white focus:outline-none cursor-not-allowed"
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
                  handleInputChange("department_id", e.target.value);
                }}
                className="w-full px-3 py-2 border border-blue-300 rounded-md bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="" hidden>Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.department_name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={job.department_name || ""}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none cursor-not-allowed"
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
                  ? editedJob?.carder_amount || ""
                  : job.carder_amount || ""
              }
              onChange={(e) => {
                const value = parseInt(e.target.value);
                handleInputChange("carder_amount", value);
              }}
              readOnly={!isFieldEditable("carder_amount")}
              min={isActive ? minimumCarderAmount : 1}
              className={`w-full px-3 py-2 border rounded-md ${
                isFieldEditable("carder_amount")
                  ? "border-blue-300 bg-white focus:outline-none focus:border-blue-500"
                  : "border-gray-300 bg-white focus:outline-none cursor-not-allowed"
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
                value={editedJob?.reporting_job_id || ""}
                onChange={(e) =>
                  handleInputChange("reporting_job_id", e.target.value)
                }
                className="w-full px-3 py-2 border border-blue-300 rounded-md bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="" hidden>Select Reporting Role</option>
                {reportingRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={job.reporting_job_role || ""}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none cursor-not-allowed"
              />
            )}
          </div>

          {/* Pending Profile Additional Fields */}
          {isPending && isEditing && (
            <>
              {[
                "skills",
                "knowledge",
                "experience",
                "values",
                "certifications",
              ].map((field) => (
                <div key={field}>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                  </h3>
                  <textarea
                    value={(editedJob as any)[field] || ""}
                    onChange={(e) =>
                      handleInputChange(
                        field as keyof JobProfile,
                        e.target.value
                      )
                    }
                    className="w-full px-3 py-2 border border-blue-300 rounded-md bg-white focus:outline-none focus:border-blue-500"
                    rows={3}
                  />
                </div>
              ))}
            </>
          )}
        </div>

        {/* Read-only sections */}
        {(!isEditing || isActive) && (
          <div className="bg-white rounded-lg cursor-not-allowed border border-gray-300 mb-4 p-4">
            {[
              "knowledge",
              "skills",
              "values",
              "experience",
              "certifications",
            ].map((field) =>
              (job as any)[field] ? (
                <div key={field} className="p-4 border-b border-gray-200 pb-3">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                  </h2>
                  <div className="bg-white rounded-lg border border-green-400 mb-4 p-4">
                    <p className="text-gray-700 leading-relaxed text-sm">
                      {(job as any)[field]}
                    </p>
                  </div>
                </div>
              ) : null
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
