import React, { useState, useEffect } from "react";
import { Upload, ChevronDown } from "lucide-react";
import api from "../../services/api";

interface Department {
  id: number;
  department_name: string;
  created_at?: string;
  updated_at?: string;
}



type AddJobProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newJobProfile: { jobRole: any; department: any }) => void; // pass FormData to parent
};

const AddJobProfileModal: React.FC<AddJobProfileModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    jobRole: "",
    department: "",
    file: null as File | null,
  });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const token = localStorage.getItem("authToken");
      const response = await api.get("/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(response.data.data || []);
    } catch (error) {
      console.error("Error fetching departments:", error);
      setErrors((prev) => ({
        ...prev,
        department: "Failed to load departments",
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
    if (!formData.department.trim())
      newErrors.department = "Department is required";
    if (!formData.file) newErrors.file = "Please upload a PDF file";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const performedByUserId = user.id;

    const payload = new FormData();
    payload.append("job_profile_title", formData.jobRole);
    payload.append("department_id", String(formData.department));
    payload.append("performedByUserId", String(performedByUserId));
    if (formData.file) payload.append("job_profile_pdf", formData.file);

    const newJobProfile = {
      jobRole: formData.jobRole,
      department: formData.department,
    };

    onSave(newJobProfile); // send FormData to parent
    setFormData({ jobRole: "", department: "", file: null });
    setErrors({});
  };

  const handleCancel = () => {
    setFormData({ jobRole: "", department: "", file: null });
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
              className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.jobRole ? "border-red-500" : "border-gray-300"
              }`}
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
                value={formData.department}
                onChange={(e) =>
                  handleInputChange("department", e.target.value)
                }
                disabled={loadingDepartments}
                className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white ${
                  errors.department ? "border-red-500" : "border-gray-300"
                } ${loadingDepartments ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <option value="">
                  {loadingDepartments ? "Loading..." : "Select Department"}
                </option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.department_name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
            {errors.department && (
              <p className="text-red-500 text-sm mt-1">{errors.department}</p>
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
              }`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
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
                <label className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium">
                  Click here
                  <span className="text-gray-600"> to upload or drag and drop</span>
                  <input
                    type="file"
                    accept=".pdf"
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
            className="px-30 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-30 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddJobProfileModal;
