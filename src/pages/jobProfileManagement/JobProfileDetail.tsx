import React, { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";
import ApproveRejectJobProfile from "./approveRejectJobProfile";
import ActivateDeactivateJobProfile from "./activateDeactivateJobProfile";
import DeleteJobProfile from "./deleteJobProfile";
import { Edit } from "lucide-react";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";
import UnsavedChangesModal from "../../components/unSavedChangesModal";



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
  status?: string;
  rejection_reason?: string;
  created_at?: string;
  updated_at?: string;
};

type Department = {
  department_id: number;
  department_name: string;
  is_active?: boolean;
  department_head_id?: number;
  department_head_name?: string;
};

type ReportingRole = {
  id: number;
  name: string;
  department_id: number;
};

const JobProfileDetails: React.FC = () => {
  
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<JobProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedJob, setEditedJob] = useState<JobProfile | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [allReportingRoles, setAllReportingRoles] = useState<ReportingRole[]>([]);
  const [filteredReportingRoles, setFilteredReportingRoles] = useState<ReportingRole[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [minimumCarderAmount, setMinimumCarderAmount] = useState(0);

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];
  const hasEditJobProfile = allowedFeatureIds.includes("JP005");


  const {
    hasUnsavedChanges,
    setHasUnsavedChanges,
    checkUnsavedChanges,
    showModal,
    setShowModal,
    pendingNavigation,
    setPendingNavigation
  } = useUnsavedChangesContext();
  
  // Track changes
  useEffect(() => {
    if (!job || !editedJob) return;
    
    const changed =
      job.job_profile_title !== editedJob.job_profile_title ||
      job.carder_amount !== editedJob.carder_amount ||
      job.department_id !== editedJob.department_id ||
      job.reporting_job_id !== editedJob.reporting_job_id ||
      job.skills !== editedJob.skills ||
      job.values !== editedJob.values ||
      job.knowledge !== editedJob.knowledge ||
      job.experience !== editedJob.experience ||
      job.certifications !== editedJob.certifications;
  
    setHasUnsavedChanges(changed && isEditing);
  }, [editedJob, job, isEditing]);
  

  const navigate = useNavigate();

const handleNavigate = (path: string) => {
  if (hasUnsavedChanges) {
    setPendingNavigation(() => () => navigate(path));
    setShowModal(true);
  } else {
    navigate(path);
  }
};

  useEffect(() => {
    if (!id) return;

    const fetchAllData = async () => {
      try {
        const [deptResponse, rolesResponse, jobResponse] = await Promise.all([
          api.get("/departments"),
          api.get("/job-profiles"),
          api.get(`/job-profiles/${id}`)
        ]);

        let fetchedDepartments: Department[] = [];
        if (deptResponse.data.success) {
          fetchedDepartments = deptResponse.data.data;
          setDepartments(fetchedDepartments);
        }

        let rolesWithDept: ReportingRole[] = [];
        if (rolesResponse.data.success) {
          const activeJobs = rolesResponse.data.data.filter(
            (job: any) => job.status === "Active"
          );
          rolesWithDept = activeJobs.map((job: any) => ({
            id: job.job_profile_id,
            name: job.job_profile_title,
            department_id: job.department_id
          }));
          setAllReportingRoles(rolesWithDept);
        }

        if (jobResponse.data.success) {
          const jobData = jobResponse.data.data;

          if (jobData.department_name && fetchedDepartments.length > 0) {
            const dept = fetchedDepartments.find(
              d => d.department_name.trim().toLowerCase() === jobData.department_name.trim().toLowerCase()
            );
            if (dept) {
              jobData.department_id = dept.department_id;
            }
          }

          setJob(jobData);
          setEditedJob({ ...jobData });

          if (jobData.status === "Active") {
            setMinimumCarderAmount(jobData.no_of_users || 0);
          }

          // Filter reporting roles by department
          if (jobData.department_id && rolesWithDept.length > 0) {
            const filtered = rolesWithDept.filter(
              (role: ReportingRole) => role.department_id === jobData.department_id
            );
            setFilteredReportingRoles(filtered);
          }
        }
      } catch (error) {
        console.error("API Error:", error);
        setErrorMessage("Failed to load job profile data");
      }
    };

    fetchAllData();
  }, [id]);

  if (!job) return <div className="p-6">Loading job profile...</div>;

  const isPending = job.status === "Pending";
  const isActive = job.status === "Active";
  const isInactive = job.status === "Inactive";

  const handleEdit = () => {
    setIsEditing(true);
    setErrorMessage("");
    setSuccessMessage("");
    if (job) {
      setEditedJob({ ...job });
      // Filter roles when entering edit mode
      if (job.department_id) {
        const filtered = allReportingRoles.filter(
          role => role.department_id === job.department_id
        );
        setFilteredReportingRoles(filtered);
      }
    }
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
    
    if (field === "department_id") {
      const selectedDept = departments.find(d => d.department_id === Number(value));
      
      // Filter reporting roles by selected department
      const filtered = allReportingRoles.filter(
        role => role.department_id === Number(value)
      );
      setFilteredReportingRoles(filtered);
      
      // Clear reporting job role when department changes
      setEditedJob({ 
        ...editedJob, 
        department_id: Number(value),
        department_name: selectedDept?.department_name || "",
        reporting_job_id: undefined,
        reporting_job_role: ""
      });
    }
    else if (field === "reporting_job_id") {
      const selectedRole = filteredReportingRoles.find(r => r.id === Number(value));
      setEditedJob({ 
        ...editedJob, 
        reporting_job_id: value ? Number(value) : undefined,
        reporting_job_role: selectedRole?.name || ""
      });
    }
    else {
      setEditedJob({ ...editedJob, [field]: value });
    }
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
      if (!editedJob.department_id || isNaN(editedJob.department_id) || editedJob.department_id === 0) {
        setErrorMessage("Please select a department.");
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
      const userStr = localStorage.getItem("user");

      if (!token) {
        setErrorMessage("Authentication token not found. Please log in again.");
        setIsLoading(false);
        return;
      }

      if (!userStr) {
        setErrorMessage("User data not found. Please log in again.");
        setIsLoading(false);
        return;
      }

      let user;
      try {
        user = JSON.parse(userStr);
      } catch (parseError) {
        setErrorMessage("Invalid user data. Please log in again.");
        setIsLoading(false);
        return;
      }

      const performedByUserId = user.id || user.user_id || user.userId;

      if (!performedByUserId) {
        setErrorMessage("User ID not found. Please log in again.");
        setIsLoading(false);
        return;
      }

      let payload: any;
      let response;

      if (isPending) {
        payload = {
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

        response = await api.put(`/job-profiles/pending/${id}`, payload, {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });
        
        if (response.data.success) {
          const updatedJob = {
            ...response.data.data,
            department_name: editedJob.department_name,
            reporting_job_role: editedJob.reporting_job_role
          };
          setJob(updatedJob);
          setEditedJob(updatedJob);
          setIsEditing(false);
          setSuccessMessage("Job Profile successfully updated.");
          setTimeout(() => setSuccessMessage(""), 3000);
        } else {
          setErrorMessage(response.data.message || "Update failed.");
        }
      } else if (isActive) {
        payload = {
          job_profile_id: editedJob.job_profile_id,
          carder_amount: editedJob.carder_amount,
          reporting_job_id: editedJob.reporting_job_id ? Number(editedJob.reporting_job_id) : null,
          performedByUserId,
        };

        response = await api.put(`/job-profiles/update`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });

        if (response?.data?.success) {
          const updatedJob = {
            ...(response.data.data || editedJob),
            reporting_job_role: editedJob.reporting_job_role
          };
          setJob(updatedJob);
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
      }
    } catch (error: any) {
      console.error("Error updating job profile:", error);

      if (error.response?.status === 401) {
        setErrorMessage(
          "Your session has expired. Please log in again to continue."
        );
        setTimeout(() => {
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
          window.location.href = "/login";
        }, 2000);
      } else if (error.response?.status === 403) {
        setErrorMessage(
          "You don't have permission to update job profiles. Please contact your administrator."
        );
      } else if (error.response?.data?.message) {
        setErrorMessage(error.response.data.message);
      } else if (error.message) {
        setErrorMessage(`Error: ${error.message}`);
      } else {
        setErrorMessage(
          "Something went wrong. Please check your connection and try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const cancelSubmit = () => setShowConfirmation(false);

  const isFieldEditable = (field: string) => {
    if (!isEditing) return false;

    if (isPending) {
      return ![
        "department_name",
        "no_of_users",
        "created_at",
        "updated_at",
      ].includes(field);
    }

    if (isActive) {
      return [
        "carder_amount",
        "career_account",
        "reporting_job_id",
        "reporting_job_role",
      ].includes(field);
    }

    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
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
            style={{ animation: "slideInOut 5s forwards" }}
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

        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {job.job_profile_title}
            </h1>
            <p className="text-gray-900">{job.department_name}</p>
          </div>

          <div className="flex items-center space-x-3">
            {isPending && !isEditing && <ApproveRejectJobProfile />}
            {isPending && !isEditing && <DeleteJobProfile />}
            {(isActive || isInactive) &&  !isEditing && <ActivateDeactivateJobProfile />}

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

        <div className="bg-white rounded-lg border border-gray-300 mb-6 p-4 grid grid-cols-1 gap-4">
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
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.department_id} value={dept.department_id}>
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

          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-1">
              Reporting Job Role (Optional)
            </h3>
            {isEditing ? (
              <select
                value={editedJob?.reporting_job_id || ""}
                onChange={(e) =>
                  handleInputChange("reporting_job_id", e.target.value)
                }
                className="w-full px-3 py-2 border border-blue-300 rounded-md bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="">Select Reporting Role</option>
                {filteredReportingRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={job.reporting_job_role || "No Reporting Role"}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none cursor-not-allowed"
              />
            )}
          </div>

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
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
              >
                No
              </button>
              <button
                onClick={confirmSubmit}
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  "Yes"
                )}
              </button>
            </div>
          </div>
          <UnsavedChangesModal
  isOpen={showModal}
  onStay={() => setShowModal(false)}
  onLeave={() => {
    setShowModal(false);
    setHasUnsavedChanges(false);
    pendingNavigation && pendingNavigation();
    setPendingNavigation(null);
  }}
/>

        </div>
      )}
    </div>
  );
};

export default JobProfileDetails;