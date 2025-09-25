import React, { useState, useEffect } from "react";
import { Upload, ChevronDown, Search, X, Check } from "lucide-react";

interface Department {
  department_id: number;
  department_name: string;
  is_active: boolean;
  department_head_id?: number | null;
  department_head_name?: string;
}

interface JobRole {
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
}

interface ExtractedData {
  knowledge: string[];
  skills: string[];
  values: string[];
  experience: string[];
  certifications: string[];
}

const AddJobProfilePage: React.FC = () => {
  // Use a mock navigate function if useNavigate is not available
  const navigate = (path: any) => {
    console.log("Navigate to:", path);
    // You can replace this with your actual navigation logic
    if (typeof path === 'number' && path === -1) {
      window.history.back();
    }
  };

  const [formData, setFormData] = useState({
    jobProfileTitle: "",
    departmentId: "",
    carderAmount: "",
    reportingJobRoleId: "",
    file: null as File | null,
  });
  
  const [departments, setDepartments] = useState<Department[]>([]);
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [filteredJobRoles, setFilteredJobRoles] = useState<JobRole[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [loadingJobRoles, setLoadingJobRoles] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  
  // New states for extraction functionality
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [hasExtracted, setHasExtracted] = useState(false);
  const [showJobRoleDropdown, setShowJobRoleDropdown] = useState(false);
  const [jobRoleSearchTerm, setJobRoleSearchTerm] = useState("");

  // Mock API service - replace with your actual API
  const api = {
    get: async (url: string, options?: any) => {
      // Mock API responses
      if (url === "/departments") {
        return {
          data: {
            data: [
              { department_id: 1, department_name: "Human Resources", is_active: true },
              { department_id: 2, department_name: "Engineering", is_active: true },
              { department_id: 3, department_name: "Marketing", is_active: true },
            ]
          }
        };
      }
      if (url === "/job-profiles") {
        return {
          data: {
            data: [
              { job_profile_id: 1, job_profile_title: "Senior Developer", department_name: "Engineering" },
              { job_profile_id: 2, job_profile_title: "HR Manager", department_name: "Human Resources" },
              { job_profile_id: 3, job_profile_title: "Marketing Lead", department_name: "Marketing" },
            ]
          }
        };
      }
      return { data: { data: [] } };
    },
    post: async (url: string, data: any, options?: any) => {
      // Mock successful response
      return {
        data: {
          success: true,
          message: "Job Profile successfully created",
          data: { status: "Active" }
        }
      };
    }
  };
  
  const fetchDepartments = async () => {
    try {
      setLoadingDepartments(true);
      const response = await api.get("/departments");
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

  const fetchJobRoles = async () => {
    try {
      setLoadingJobRoles(true);
      const response = await api.get("/job-profiles");
      const roles = response.data.data || [];
      setJobRoles(roles);
      setFilteredJobRoles(roles);
    } catch (error) {
      console.error("Failed to load job roles:", error);
    } finally {
      setLoadingJobRoles(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchJobRoles();
  }, []);

  useEffect(() => {
    const filtered = jobRoles.filter(role =>
      role.job_profile_title.toLowerCase().includes(jobRoleSearchTerm.toLowerCase())
    );
    setFilteredJobRoles(filtered);
  }, [jobRoleSearchTerm, jobRoles]);

  const handleInputChange = (field: string, value: string | File | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleJobRoleSearch = (searchTerm: string) => {
    setJobRoleSearchTerm(searchTerm);
    setShowJobRoleDropdown(true);
  };

  const selectJobRole = (roleId: number, roleTitle: string) => {
    handleInputChange("reportingJobRoleId", roleId.toString());
    setJobRoleSearchTerm(roleTitle);
    setShowJobRoleDropdown(false);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.jobProfileTitle.trim()) 
      newErrors.jobProfileTitle = "Please enter a job profile title.";
    
    if (!formData.departmentId.trim())
      newErrors.departmentId = "Please select a department.";
    
    if (!formData.carderAmount.trim() || isNaN(Number(formData.carderAmount)) || Number(formData.carderAmount) <= 0)
      newErrors.carderAmount = "Please enter a valid carder amount.";
    
    if (!formData.reportingJobRoleId.trim())
      newErrors.reportingJobRoleId = "Please select a reporting job role.";
    
    if (!formData.file) 
      newErrors.file = "Please upload a valid JD in PDF format.";
    
    if (!hasExtracted)
      newErrors.extract = "Please click Extract Details before submitting.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleExtractDetails = async () => {
    if (!formData.file) {
      setErrors((prev) => ({ ...prev, file: "Please upload a PDF file first." }));
      return;
    }

    setIsExtracting(true);
    setErrors({});

    try {
      // Mock extraction - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockExtracted = {
        knowledge: ["Project Management", "Software Development"],
        skills: ["Leadership", "Communication", "Problem Solving"],
        values: ["Integrity", "Innovation"],
        experience: ["5+ years in similar role"],
        certifications: ["PMP", "Agile Certification"],
      };
      
      setExtractedData(mockExtracted);
      setHasExtracted(true);
    } catch (error: any) {
      console.error("Error extracting details:", error);
      setErrorMessage("Failed to extract details from the PDF. Please try again.");
    } finally {
      setIsExtracting(false);
    }
  };

  const updateExtractedData = (section: keyof ExtractedData, index: number, value: string) => {
    if (!extractedData) return;
    
    const updated = { ...extractedData };
    updated[section] = [...updated[section]];
    updated[section][index] = value;
    setExtractedData(updated);
  };

  const addExtractedItem = (section: keyof ExtractedData) => {
    if (!extractedData) return;
    
    const updated = { ...extractedData };
    updated[section] = [...updated[section], ""];
    setExtractedData(updated);
  };

  const removeExtractedItem = (section: keyof ExtractedData, index: number) => {
    if (!extractedData) return;
    
    const updated = { ...extractedData };
    updated[section] = updated[section].filter((_, i) => i !== index);
    setExtractedData(updated);
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      // Mock user data - replace with actual localStorage access
      const mockUser = { id: 1 };
      const performedByUserId = mockUser.id;
      
      if (!performedByUserId) {
        setErrors({ general: "User not found. Please login again." });
        setIsSubmitting(false);
        return;
      }

      const response = await api.post("/job-profiles/create", {
        job_profile_title: formData.jobProfileTitle,
        department_id: formData.departmentId,
        carder_amount: formData.carderAmount,
        reporting_job_role_id: formData.reportingJobRoleId,
        performedByUserId: performedByUserId.toString(),
        extracted_data: extractedData,
      });

      if (response.data.success) {
        const status = response.data.data?.status || "created";
        setSuccessMessage(`Job Profile successfully created with status: ${status}.`);
        setTimeout(() => {
          setSuccessMessage(null);
          navigate(-1);
        }, 3000);
      }

      setFormData({ 
        jobProfileTitle: "", 
        departmentId: "", 
        carderAmount: "", 
        reportingJobRoleId: "", 
        file: null 
      });
      setExtractedData(null);
      setHasExtracted(false);
      setJobRoleSearchTerm("");
      setErrors({});
    } catch (error: any) {
      console.error("Error saving job profile:", error);
      setErrorMessage("Something went wrong. Please try again later.");
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setFormData({ 
      jobProfileTitle: "", 
      departmentId: "", 
      carderAmount: "", 
      reportingJobRoleId: "", 
      file: null 
    });
    setExtractedData(null);
    setHasExtracted(false);
    setJobRoleSearchTerm("");
    setErrors({});
    navigate(-1);
  };

  const renderExtractedSection = (title: string, section: keyof ExtractedData) => {
    if (!extractedData) return null;

    const items = extractedData[section];
    const hasData = items && items.length > 0 && items.some(item => item.trim());

    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-medium text-gray-900">{title}</h4>
          <button
            onClick={() => addExtractedItem(section)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            type="button"
          >
            + Add
          </button>
        </div>
        
        {!hasData ? (
          <p className="text-gray-500 text-sm">No extracted data</p>
        ) : (
          <div className="space-y-2">
            {items.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateExtractedData(section, index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={`Enter ${title.toLowerCase()}`}
                />
                <button
                  onClick={() => removeExtractedItem(section, index)}
                  className="text-red-500 hover:text-red-700 p-1"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleFileUpload = (file: File | null) => {
    if (file && file.type !== "application/pdf") {
      setErrors((prev) => ({ ...prev, file: "Please select a PDF file only" }));
      return;
    }
    handleInputChange("file", file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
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
            {/* Job Profile Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Profile Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.jobProfileTitle}
                onChange={(e) => handleInputChange("jobProfileTitle", e.target.value)}
                placeholder="Enter Job Profile Title"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.jobProfileTitle ? "border-red-500" : "border-gray-300"
                } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              />
              {errors.jobProfileTitle && (
                <p className="text-red-500 text-sm mt-1">{errors.jobProfileTitle}</p>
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
                  onChange={(e) => handleInputChange("departmentId", e.target.value)}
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
                    {loadingDepartments ? "Loading departments..." : "Search by Department Name"}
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

            {/* Carder Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Carder Amount <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={formData.carderAmount}
                onChange={(e) => handleInputChange("carderAmount", e.target.value)}
                placeholder="Enter Carder Amount"
                disabled={isSubmitting}
                className={`w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.carderAmount ? "border-red-500" : "border-gray-300"
                } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              />
              {errors.carderAmount && (
                <p className="text-red-500 text-sm mt-1">{errors.carderAmount}</p>
              )}
            </div>

            {/* Reporting Job Role */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reporting Job Role <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={jobRoleSearchTerm}
                  onChange={(e) => handleJobRoleSearch(e.target.value)}
                  onFocus={() => setShowJobRoleDropdown(true)}
                  placeholder="Search by Name"
                  disabled={isSubmitting || loadingJobRoles}
                  className={`w-full px-4 py-3 pl-10 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.reportingJobRoleId ? "border-red-500" : "border-gray-300"
                  } ${isSubmitting || loadingJobRoles ? "opacity-50 cursor-not-allowed" : ""}`}
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                
                {showJobRoleDropdown && !loadingJobRoles && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {filteredJobRoles.length > 0 ? (
                      filteredJobRoles.map((role) => (
                        <div
                          key={role.job_profile_id}
                          onClick={() => selectJobRole(role.job_profile_id, role.job_profile_title)}
                          className="px-4 py-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium text-gray-900">{role.job_profile_title}</div>
                          <div className="text-sm text-gray-500">{role.department_name}</div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-gray-500">No job roles found</div>
                    )}
                  </div>
                )}
              </div>
              {errors.reportingJobRoleId && (
                <p className="text-red-500 text-sm mt-1">{errors.reportingJobRoleId}</p>
              )}
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload JD (PDF only) <span className="text-red-500">*</span>
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  errors.file ? "border-red-500 bg-red-50" : "border-blue-300 hover:border-blue-400"
                } ${isSubmitting ? "opacity-50 pointer-events-none" : ""}`}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center space-y-4">
                  <Upload className="w-12 h-12 text-blue-600" />
                  <div>
                    <label
                      className={`cursor-pointer text-blue-600 hover:text-blue-700 font-medium text-lg ${
                        isSubmitting ? "pointer-events-none" : ""
                      }`}
                    >
                      Click here to upload your file or drag and drop.
                      <input
                        type="file"
                        accept=".pdf"
                        disabled={isSubmitting}
                        onChange={(e) => handleFileUpload(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-sm text-gray-500">Supported Format : PDF</p>
                  
                  {formData.file && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center text-green-700">
                        <Check className="w-5 h-5 mr-2" />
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

            {/* Extract Details Button */}
            {formData.file && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleExtractDetails}
                  disabled={isExtracting || isSubmitting}
                  className={`px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium ${
                    isExtracting || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {isExtracting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                      Extracting Details...
                    </>
                  ) : (
                    "Extract Details"
                  )}
                </button>
              </div>
            )}

            {errors.extract && (
              <p className="text-red-500 text-sm text-center">{errors.extract}</p>
            )}

            {/* Extracted Details */}
            {extractedData && (
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Extracted Details
                </h3>
                
                {renderExtractedSection("Knowledge", "knowledge")}
                {renderExtractedSection("Skills", "skills")}
                {renderExtractedSection("Values", "values")}
                {renderExtractedSection("Experience", "experience")}
                {renderExtractedSection("Certifications", "certifications")}
              </div>
            )}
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
              disabled={isSubmitting || !hasExtracted}
              className={`px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium ${
                isSubmitting || !hasExtracted ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </div>

      {/* Click outside to close job role dropdown */}
      {showJobRoleDropdown && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setShowJobRoleDropdown(false)}
        />
      )}

      {/* Success Notification */}
      {successMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
            style={{ animation: "slideInOut 3s forwards" }}
          >
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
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
              type="button"
            >
              <X className="w-4 h-4" />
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
                <span className="text-yellow-600 text-3xl font-bold">?</span>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Confirm Job Profile Creation
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to add this job profile?
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  onClick={() => setShowConfirmSave(false)}
                  disabled={isSubmitting}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={async () => {
                    await handleSave();
                    setShowConfirmSave(false);
                  }}
                  disabled={isSubmitting}
                  type="button"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    "Yes, Add Job Profile"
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