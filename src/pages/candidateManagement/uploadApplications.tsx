import { useState, useEffect, useRef } from "react";
import { Upload, X, ChevronDown } from "lucide-react";
import api from "../../services/api";
import ApplicationDetailsReview from "./applicationDetails";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/auth";

type JobProfile = {
  job_profile_id: number;
  job_profile_title: string;
  department_name: string;
  has_vacancies: boolean;
};

type ApplicationDetail = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  fileName: string;
  isDuplicate?: boolean;
  extractedData?: any;
  stored_cv_filename?: string;
  stored_cv_path?: string;
};

const UploadApplications = () => {
  const [selectedJobProfile, setSelectedJobProfile] =
    useState<JobProfile | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showReviewPage, setShowReviewPage] = useState(false);
  const [extractedApplications, setExtractedApplications] = useState<
    ApplicationDetail[]
  >([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Auto-hide messages after delay
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => {
        setErrorMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch job profiles with vacancies
  useEffect(() => {
    const fetchJobProfiles = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/job-profiles/vacancy");
        const data = response.data?.data || response.data || [];
        const profilesWithVacancies = data.filter(
          (profile: JobProfile) => (profile.has_vacancies === true || profile.has_vacancies === false)
        );
        setJobProfiles(profilesWithVacancies);

        if (profilesWithVacancies.length === 0) {
          setError("No job profiles with vacancies available at the moment.");
        }
      } catch (err) {
        console.error("Failed to fetch job profiles:", err);
        setError("Failed to load job profiles. Please try again.");
        setErrorMessage("Failed to load job profiles. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobProfiles();
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const pdfFiles = Array.from(files).filter(
        (file) => file.type === "application/pdf"
      );

      if (pdfFiles.length !== files.length) {
        setErrorMessage(
          "Only PDF files are allowed. Non-PDF files have been filtered out."
        );
      }

      if (pdfFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...pdfFiles]);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    const files = event.dataTransfer.files;
    if (files) {
      const pdfFiles = Array.from(files).filter(
        (file) => file.type === "application/pdf"
      );

      if (pdfFiles.length !== files.length) {
        setErrorMessage(
          "Only PDF files are allowed. Non-PDF files have been filtered out."
        );
      }

      if (pdfFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...pdfFiles]);
      }
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCancel = () => {
    setSelectedJobProfile(null);
    setSelectedFiles([]);
    setShowReviewPage(false);
    setExtractedApplications([]);
    navigate(-1);
  };

  const handleSelectJobProfile = (profile: JobProfile) => {
    setSelectedJobProfile(profile);
    setIsDropdownOpen(false);
  };

  const getUserIdFromStorage = (): string => {
    const token = authService.getToken();
    const userStr = localStorage.getItem("user");

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    if (!userStr) {
      throw new Error("User data not found. Please log in again.");
    }

    let user;
    try {
      user = JSON.parse(userStr);
    } catch (parseError) {
      throw new Error("Invalid user data. Please log in again.");
    }

    const performedByUserId = user.id || user.user_id || user.userId;

    if (!performedByUserId) {
      throw new Error("User ID not found. Please log in again.");
    }

    return performedByUserId;
  };

  const extractDataFromPDFs = async (
    files: File[]
  ): Promise<ApplicationDetail[]> => {
    try {
      const performedByUserId = getUserIdFromStorage();

      const formData = new FormData();
      formData.append("performedByUserId", performedByUserId);
      formData.append(
        "job_profile_id",
        selectedJobProfile!.job_profile_id.toString()
      );

      files.forEach((file) => {
        formData.append("cvs", file);
      });

      const response = await api.post("/applications/extract", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Handle the nested extractions array from backend
      const extractedCandidates = response.data?.data?.extractions || 
                                   response.data?.extractions || 
                                   response.data?.data || 
                                   [];

      if (!extractedCandidates || extractedCandidates.length === 0) {
        throw new Error(
          "No data could be extracted from the uploaded files. Please check the PDFs and try again."
        );
      }

      console.log("Extracted candidates from backend:", extractedCandidates);

      return extractedCandidates.map((candidate: any, index: number) => {
        // Access nested PersonalInfo object
        const personalInfo = candidate.PersonalInfo || {};
        
        const mappedCandidate = {
          id: `app-${Date.now()}-${index}`,
          // Use PersonalInfo.full_name
          name: (personalInfo.full_name || "").trim().toLowerCase().split(' ').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
          // Use PersonalInfo.email
          email: (personalInfo.email || "").trim(),
          // Use PersonalInfo.phone
          phoneNumber: (personalInfo.phone || "").trim(),
          fileName: files[index]?.name || `document-${index + 1}.pdf`,
          isDuplicate: false,
          extractedData: candidate,
          stored_cv_filename: candidate.stored_cv_filename || "",
          stored_cv_path: candidate.stored_cv_path || "",
        };

        console.log(`Mapped candidate ${index}:`, mappedCandidate);
        return mappedCandidate;
      });
    } catch (error: any) {
      console.error("PDF extraction failed:", error);
      throw error;
    }
  };

  const getBackendErrorMessage = (err: any): string => {
    if (err.response?.data?.message) {
      return err.response.data.message;
    }

    if (
      err.response?.data?.details &&
      Array.isArray(err.response.data.details)
    ) {
      return err.response.data.details[0]?.message || "An error occurred";
    }

    if (err.response?.data?.error) {
      return err.response.data.error;
    }

    if (err.message) {
      return err.message;
    }

    return "An unexpected error occurred. Please try again.";
  };

  const validateApplications = (apps: ApplicationDetail[]): string | null => {
    for (const app of apps) {
      if (!app.name?.trim()) return "All applications must have a name";
      if (!app.email?.trim()) return "All applications must have an email";
      if (!app.phoneNumber?.trim())
        return "All applications must have a phone number";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email))
        return "Invalid email format";
    }
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedJobProfile) {
      setErrorMessage("Please select a job profile");
      return;
    }
    if (selectedFiles.length === 0) {
      setErrorMessage("Please upload at least one file");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const extractedData = await extractDataFromPDFs(selectedFiles);

      if (!extractedData || extractedData.length === 0) {
        setErrorMessage(
          "No data could be extracted from the uploaded files. Please check the PDFs and try again."
        );
        setLoading(false);
        return;
      }

      // ✅ SET THE EXTRACTED DATA TO STATE
      setExtractedApplications(extractedData);
      
      // ✅ THEN SHOW THE REVIEW PAGE
      setShowReviewPage(true);
    } catch (err: any) {
      console.error("Failed to process applications:", err);
      const errorMsg = getBackendErrorMessage(err);
      setErrorMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    setShowReviewPage(false);
  };

  const handleSaveApplications = async (
    applications: ApplicationDetail[]
  ) => {
    if (!selectedJobProfile) {
      setErrorMessage("No job profile selected");
      return;
    }

    if (!applications || applications.length === 0) {
      setErrorMessage("No applications to save");
      return;
    }

    // Validate all fields are filled
    const validationError = validateApplications(applications);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      // Get user ID
      const performedByUserId = getUserIdFromStorage();

      // Upload each application individually
      let successCount = 0;
      let failedCount = 0;
      const failedApplications: string[] = [];

      for (let i = 0; i < applications.length; i++) {
        const app = applications[i];
        
        try {
          // Create FormData for each application
          const payload = {
            job_profile_id: selectedJobProfile.job_profile_id,
            performedByUserId: performedByUserId,
            name: app.name.trim(),
            email: app.email.trim(),
            phone_number: app.phoneNumber.trim(),
            stored_cv_filename: app.stored_cv_filename || "",
            stored_cv_path: app.stored_cv_path || "",
            extractedData: app.extractedData || {},
          };
          
          console.log(`Uploading application ${i + 1}/${applications.length}:`, payload);

          // Make individual request
          const response = await api.post("/applications/save", payload, {
            headers: {
              "Content-Type": "application/json",
            },
          });

          console.log(`✅ Application ${i + 1} uploaded successfully:`, response.data);
          successCount++;

        } catch (err: any) {
          console.error(`❌ Failed to upload application ${i + 1}:`, err);
          failedCount++;
          failedApplications.push(`${app.name} (${app.email})`);
        }
      }

      // Show summary message
      if (failedCount === 0) {
        setSuccessMessage(
          `All ${successCount} application(s) uploaded for ${selectedJobProfile.job_profile_title} position successfully!`
        );
        setTimeout(() => {
          handleCancel();
        }, 3000);
      } else if (successCount === 0) {
        setErrorMessage(
          `Failed to upload all ${failedCount} application(s). Please try again.`
        );
      } else {
        setErrorMessage(
          `${successCount} application(s) uploaded successfully, but ${failedCount} failed: ${failedApplications.join(", ")}`
        );
      }

    } catch (err: any) {
      console.error("❌ Error in batch upload process:", err);
      const errorMsg = getBackendErrorMessage(err);
      setErrorMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Success Message */}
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
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Error Message */}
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
              <p className="text-red-800 font-medium text-sm">{errorMessage}</p>
            </div>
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

      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Upload applications
            </h1>
            <p className="text-sm text-gray-600">
              Manage and review all candidates under your assigned vacancies.
              Upload applications in here.
            </p>
          </div>

          {!showReviewPage ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Select Job Profile
                </label>
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    disabled={loading || jobProfiles.length === 0}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-left focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    {selectedJobProfile ? (
                      <div className="flex items-center gap-2 text-gray-900">
                        {selectedJobProfile.has_vacancies && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                        )}
                        <span>{selectedJobProfile.job_profile_title}</span>
                      </div>
                    ) : (
                      <div className="text-gray-500">
                        {loading
                          ? "Loading job profiles..."
                          : jobProfiles.length === 0
                          ? "No job profiles available"
                          : "Select the Job Profile"}
                      </div>
                    )}
                  </button>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  </div>

                  {isDropdownOpen && jobProfiles.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {jobProfiles.map((profile) => (
                        <button
                          key={profile.job_profile_id}
                          type="button"
                          onClick={() => handleSelectJobProfile(profile)}
                          className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex items-center gap-2">
                            {profile.has_vacancies && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                            )}
                            <div className="text-gray-900 font-medium">
                              {profile.job_profile_title}
                            </div>
                          </div>
                          <div className="text-sm text-gray-500 ml-4">
                            {profile.department_name}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              </div>

              <input
                id="file-upload"
                type="file"
                accept=".pdf"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />

              <label
                htmlFor="file-upload"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`block border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                {selectedFiles.length === 0 ? (
                  <div>
                    <div className="flex justify-center mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Upload className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    <p className="text-gray-600 mb-1">
                      <span className="text-blue-600 hover:text-blue-700 font-medium">
                        Click here
                      </span>{" "}
                      to upload your files or drag and drop.
                    </p>
                    <p className="text-sm text-gray-500">
                      Supported Format: PDF (Multiple files allowed)
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-center mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Upload className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    <p className="text-gray-600 mb-1">
                      <span className="text-blue-600 hover:text-blue-700 font-medium">
                        Click here
                      </span>{" "}
                      to add more files
                    </p>
                  </div>
                )}
              </label>

              {selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-gray-700">
                    Selected Files ({selectedFiles.length})
                  </p>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-lg border border-gray-200"
                      >
                        <div className="w-10 h-10 bg-green-100 rounded flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-5 h-5 text-green-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            handleRemoveFile(index);
                          }}
                          className="text-gray-400 hover:text-red-600 transition-colors flex-shrink-0"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={handleCancel}
                  className="px-6 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={
                    !selectedJobProfile || selectedFiles.length === 0 || loading
                  }
                  className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {loading ? "Processing..." : `Submit (${selectedFiles.length})`}
                </button>
              </div>
            </div>
          ) : (
            <ApplicationDetailsReview
              jobProfileTitle={selectedJobProfile?.job_profile_title || ""}
              applications={extractedApplications}
              onPrevious={handlePrevious}
              onCancel={handleCancel}
              onSaveAll={handleSaveApplications}
              loading={loading}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default UploadApplications;