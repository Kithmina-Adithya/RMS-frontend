import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, ChevronDown } from "lucide-react";
import api from "../../services/api";

interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number | null;
  department_head_name?: string;
}

const AddJobProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    jobRole: "",
    departmentId: "",
    file: null as File | null,
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [loading] = useState(false);

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const token = localStorage.getItem("authToken");
      const response = await api.get("/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(response.data.data || []);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        departmentId: "Failed to load departments",
      }));
    } finally {
      setLoadingDepartments(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleInputChange = (field: string, value: string | File | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.jobRole.trim()) newErrors.jobRole = "Job Role is required";
    if (!formData.departmentId.trim())
      newErrors.departmentId = "Department is required";
    if (!formData.file) newErrors.file = "Please upload a PDF file";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const performedByUserId = user.id;
      if (!performedByUserId) {
        setErrors({ general: "User not found. Please login again." });
        setIsSubmitting(false);
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append("job_profile_title", formData.jobRole);
      formDataToSend.append("department_id", formData.departmentId);
      formDataToSend.append("performedByUserId", performedByUserId.toString());
      if (formData.file)
        formDataToSend.append("job_profile_pdf", formData.file);

      const token = localStorage.getItem("authToken");
      const response = await api.post("/job-profiles/create", formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Success
      if (response.data.success) {
        setSuccessMessage(response.data.message);
        setTimeout(() => {
          setSuccessMessage(null);
          navigate(-1); // Go back to previous page
        }, 3000);
      }

      setFormData({ jobRole: "", departmentId: "", file: null });
      setErrors({});
    } catch (error: any) {
      console.error("Error saving job profile:", error);

      if (error.response) {
        const serverData = error.response.data;
        console.log("Server Response:", serverData);

        // Map backend errors to field-level messages
        if (serverData.error === "Data already exists") {
          setErrors((prev) => ({
            ...prev,
            jobRole:
              "Job profile with this title already exists in this department. Please choose a different title.",
          }));
        } else {
          setErrorMessage(serverData.message || "Failed to save job profile.");
        }
      } else if (error.request) {
        setErrorMessage("No response from server. Please try again.");
      } else {
        setErrorMessage(error.message || "Failed to save job profile.");
      }

      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFormData({ jobRole: "", departmentId: "", file: null });
    setErrors({});
    navigate(-1); // Go back to previous page
  };

  return (
    <>
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Add Job Profile
          </h1>
          <p className="text-gray-600">
            Create a new job profile by filling out the form below. All fields are required.
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-sm p-8">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {errors.general}
            </div>
          )}

          <div className="space-y-6">
            {/* Job Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.jobRole}
                onChange={(e) => handleInputChange("jobRole", e.target.value)}
                placeholder="Enter job role title"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.jobRole ? "border-red-500" : "border-gray-300"
                } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              />
              {errors.jobRole && (
                <p className="text-red-500 text-sm mt-1">{errors.jobRole}</p>
              )}
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.departmentId}
                  onChange={(e) =>
                    handleInputChange("departmentId", e.target.value)
                  }
                  disabled={loadingDepartments || isSubmitting}
                  className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white transition-colors ${
                    errors.departmentId ? "border-red-500" : "border-gray-300"
                  } ${
                    loadingDepartments || isSubmitting
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  <option value="">
                    {loadingDepartments ? "Loading departments..." : "Select a department"}
                  </option>
                  {departments.map((dept) => (
                    <option key={dept.department_id} value={dept.department_id}>
                      {dept.department_name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              </div>
              {errors.departmentId && (
                <p className="text-red-500 text-sm mt-1">{errors.departmentId}</p>
              )}
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Job Profile (PDF) <span className="text-red-500">*</span>
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  errors.file ? "border-red-500 bg-red-50" : "border-blue-300 hover:border-blue-400"
                } ${isSubmitting ? "opacity-50 pointer-events-none" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (isSubmitting) return;
                  const file = e.dataTransfer.files[0];
                  if (file?.type === "application/pdf")
                    handleInputChange("file", file);
                  else
                    setErrors((prev) => ({
                      ...prev,
                      file: "Please select a PDF file only",
                    }));
                }}
              >
                <div className="flex flex-col items-center space-y-4">
                  <Upload className="w-12 h-12 text-blue-600" />
                  <div>
                    <label
                      className={`cursor-pointer text-blue-600 hover:text-blue-700 font-medium text-lg ${
                        isSubmitting ? "pointer-events-none" : ""
                      }`}
                    >
                      Click here to upload
                      <input
                        type="file"
                        accept=".pdf"
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleInputChange("file", e.target.files?.[0] || null)
                        }
                        className="hidden"
                      />
                    </label>
                    <p className="text-gray-600 mt-1">or drag and drop your PDF file</p>
                  </div>
                  <p className="text-sm text-gray-500">Maximum file size: 10MB</p>
                  
                  {formData.file && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center text-green-700">
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">{formData.file.name}</span>
                      </div>
                      <p className="text-sm text-green-600 mt-1">
                        File uploaded successfully
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {errors.file && (
                <p className="text-red-500 text-sm mt-1">{errors.file}</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className={`px-6 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateForm()) {
                  setShowConfirmSave(true);
                }
              }}
              disabled={isSubmitting}
              className={`px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting ? "Saving..." : "Save Job Profile"}
            </button>
          </div>
        </div>
      </div>

      {/* Success Notification */}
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
            <span className="text-green-800 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
            style={{ animation: "slideInOut 5s forwards" }}
          >
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">!</span>
              </div>
            </div>
            <span className="text-red-800 font-medium">{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmSave && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/50 z-50">
          <div className="bg-white rounded-xl p-8 w-[500px] max-w-md mx-4 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <span className="text-yellow-600 text-3xl font-bold">!</span>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Confirm Job Profile Creation
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to create this job profile? It will be submitted for review and approval.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  onClick={() => setShowConfirmSave(false)}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={async () => {
                    await handleSave();
                    setShowConfirmSave(false);
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    "Create Job Profile"
                  )}
                </button>
              </div>
            </div>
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
    </>
  );
};

export default AddJobProfilePage;