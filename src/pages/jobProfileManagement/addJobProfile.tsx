import React, { useState, useEffect } from "react";
import { Upload, ChevronDown } from "lucide-react";
import api from "../../services/api";

interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number | null;
  department_head_name?: string;
}

type AddJobProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newJobProfile: {
    jobRole: string;
    department: string;
    file?: File | null;
    performedByUserId?: number;
  }) => void;
};

const AddJobProfileModal: React.FC<AddJobProfileModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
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
    if (isOpen) fetchDepartments();
  }, [isOpen]);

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
          onClose();
        }, 3000);
      }

      const selectedDepartment = departments.find(
        (dept) => dept.department_id.toString() === formData.departmentId
      );

      onSave({
        jobRole: formData.jobRole,
        department: selectedDepartment?.department_name || "",
        file: formData.file,
        performedByUserId,
      });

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
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[100vh] overflow-y-auto">
        <div className="flex items-center justify-center p-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Add Job Profile
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.general}
            </div>
          )}

          {/* Job Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Role
            </label>
            <input
              type="text"
              value={formData.jobRole}
              onChange={(e) => handleInputChange("jobRole", e.target.value)}
              placeholder="Type Job Role"
              disabled={isSubmitting}
              className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 ${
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
              Department
            </label>
            <div className="relative">
              <select
                value={formData.departmentId}
                onChange={(e) =>
                  handleInputChange("departmentId", e.target.value)
                }
                disabled={loadingDepartments || isSubmitting}
                className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white ${
                  errors.departmentId ? "border-red-500" : "border-gray-300"
                } ${
                  loadingDepartments || isSubmitting
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
              >
                <option value="">
                  {loadingDepartments ? "Loading..." : "Select Department"}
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
              Upload Job Profile (PDF)
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center ${
                errors.file ? "border-red-500" : "border-blue-300"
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
                <Upload className="w-6 h-6 text-blue-600" />
                <label
                  className={`cursor-pointer text-blue-600 hover:text-blue-700 font-medium ${
                    isSubmitting ? "pointer-events-none" : ""
                  }`}
                >
                  Click here
                  <span className="text-gray-600">
                    {" "}
                    to upload or drag and drop
                  </span>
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
                {formData.file && (
                  <div className="mt-2 text-sm text-green-600">
                    ✓ {formData.file.name}
                  </div>
                )}
              </div>
            </div>
            {errors.file && (
              <p className="text-red-500 text-sm mt-1">{errors.file}</p>
            )}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-center space-x-10 p-6">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className={`px-30 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors ${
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
            className={`px-30 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ${
              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                ✓
              </div>
            </div>
            <div className="flex-1">
              <p className="text-green-800 font-medium text-sm">
                {successMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                !
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 font-medium text-sm">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation */}
      {showConfirmSave && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
          <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <span className="text-yellow-500 text-3xl font-bold">!</span>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Are you sure?
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to add this job profile? It will be
                immediately available for review and/or use.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  onClick={() => setShowConfirmSave(false)}
                  disabled={loading}
                >
                  No
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={async () => {
                    await handleSave();
                    setShowConfirmSave(false);
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    "Yes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddJobProfileModal;
