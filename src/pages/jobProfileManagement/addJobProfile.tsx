import React, { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import axios from "axios";

type Department = {
  id: number;
  department_name: string;
};

type AddJobProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { jobRole: string; department: string; file: File | null }) => void;
};


const AddJobProfileModal: React.FC<AddJobProfileModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<{
  jobRole: string;
  department: string;
  file: File | null;
}>({
  jobRole: "",
  department: "",
  file: null,
});


  const [errors, setErrors] = useState({
    jobRole: "",
    department: "",
    file: "",
  });

  const [departments, setDepartments] = useState<Department[]>([]);


  // Fetch departments from API when modal opens
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const deptRes = await axios.get("http://localhost:4001/api/v1/departments");
        setDepartments(deptRes.data.data || []);
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };

    if (isOpen) fetchDepartments();
  }, [isOpen]);

  const resetForm = () => {
    setFormData({ jobRole: "", department: "", file: null });
    setErrors({ jobRole: "", department: "", file: "" });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = () => {
    let valid = true;
    const newErrors = { jobRole: "", department: "", file: "" };

    if (!formData.jobRole.trim()) {
      newErrors.jobRole = "Please enter a job role";
      valid = false;
    }
    if (!formData.department.trim()) {
      newErrors.department = "Please select a department";
      valid = false;
    }
    if (!formData.file) {
      newErrors.file = "Please upload a PDF file";
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    onSave(formData);
    handleClose();
  };

  const handleFileUpload = (event: { target: { files: any[]; }; }) => {
    const file = event.target.files[0];
    if (file && file.type === "application/pdf") {
      setFormData((prev) => ({ ...prev, file }));
      setErrors((prev) => ({ ...prev, file: "" }));
    } else {
      setErrors((prev) => ({ ...prev, file: "Please select a PDF file only" }));
    }
  };

  const handleDrop = (e: { preventDefault: () => void; dataTransfer: { files: any[]; }; }) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setFormData((prev) => ({ ...prev, file }));
      setErrors((prev) => ({ ...prev, file: "" }));
    } else {
      setErrors((prev) => ({ ...prev, file: "Please drop a PDF file only" }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-center p-6">
          <h2 className="text-xl font-semibold text-gray-900">Add Job Profile</h2>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Job Role */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Job Role</label>
            <input
              type="text"
              value={formData.jobRole}
              onChange={(e) => setFormData((prev) => ({ ...prev, jobRole: e.target.value }))}
              placeholder="Type Job Role"
              className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 ${
                errors.jobRole ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
              }`}
            />
            {errors.jobRole && <p className="text-red-500 text-sm mt-1">{errors.jobRole}</p>}
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Department</label>
            <select
              value={formData.department}
              onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value }))}
              className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 ${
                errors.department ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
              }`}
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
  <option key={dept.id} value={dept.department_name}>
    {dept.department_name}
  </option>
))}

            </select>
            {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department}</p>}
          </div>

          {/* File Upload */}
          <div>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                errors.file ? "border-red-500 hover:border-red-600" : "border-blue-300 hover:border-blue-400"
              }`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <label className="cursor-pointer">
                    <span className="text-blue-600 hover:text-blue-700 font-medium">Click here</span>
                    <span className="text-gray-600"> to upload your file or drag and drop.</span>
                    <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <p className="text-sm text-gray-500">Supported Format: PDF</p>
                {formData.file && <div className="mt-2 text-sm text-green-600">✓ {formData.file.name}</div>}
              </div>
            </div>
            {errors.file && <p className="text-red-500 text-sm mt-1">{errors.file}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center space-x-10 p-6">
          <button
            onClick={handleClose}
            className="px-8 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
        </div>
      </div>

      {/* Click outside overlay */}
      <div className="absolute inset-0 -z-10" onClick={handleClose} />
    </div>
  );
};

export default AddJobProfileModal;
