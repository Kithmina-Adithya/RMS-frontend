import { useState, useEffect, useRef } from "react";
import { Upload, X, ChevronDown } from "lucide-react";
import api from "../../services/api";
import ApplicationDetailsReview from "./applicationDetails";
import { useNavigate } from "react-router-dom";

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

  // Auto-hide messages after 3 seconds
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

        console.log("API Response:", response);

        // Extract data from response
        const data = response.data?.data || response.data || [];

        // Filter only job profiles that have vacancies
        const profilesWithVacancies = data.filter(
          (profile: JobProfile) => profile.has_vacancies === true
        );

        console.log("Profiles with vacancies:", profilesWithVacancies);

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

  // Mock function to extract data from PDFs
  // Replace this with actual PDF parsing logic
  const extractDataFromPDFs = async (
    files: File[]
  ): Promise<ApplicationDetail[]> => {
    // This is a mock implementation
    // In real scenario, you would parse PDFs using a library or backend API
    return files.map((file, index) => ({
      id: `app-${Date.now()}-${index}`,
      name: "Kithmina Adithya", // This should come from PDF parsing
      email: "kithmina@gmail.com", // This should come from PDF parsing
      phoneNumber: "077 777 7777", // This should come from PDF parsing
      fileName: file.name,
    }));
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

      // Extract data from PDFs (this is where you'd call your PDF parsing logic)
      const extractedData = await extractDataFromPDFs(selectedFiles);
      setExtractedApplications(extractedData);

      // Show review page
      setShowReviewPage(true);
      setLoading(false);
    } catch (err) {
      console.error("Failed to process applications:", err);
      setErrorMessage("Failed to process applications. Please try again.");
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    setShowReviewPage(false);
  };

  const handleSaveApplications = async (applications: ApplicationDetail[]) => {
    try {
      setLoading(true);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append(
        "job_profile_id",
        selectedJobProfile!.job_profile_id.toString()
      );

      // Append all files
      selectedFiles.forEach((file) => {
        formData.append(`files`, file);
      });

      // Append application details
      formData.append("applications", JSON.stringify(applications));

      // Replace with your actual upload endpoint
      // const response = await api.post("/applications/upload", formData, {
      //   headers: {
      //     "Content-Type": "multipart/form-data",
      //   },
      // });

      console.log("Submitting applications...");
      console.log("Job Profile ID:", selectedJobProfile!.job_profile_id);
      console.log("Files:", selectedFiles);
      console.log("Application Details:", applications);

      setLoading(false);
      setSuccessMessage(`${applications.length} application(s) uploaded for ${selectedJobProfile?.job_profile_title} position successfully!`);

      // Delay navigation to allow success message to be visible
      setTimeout(() => {
        handleCancel();
      }, 3000); // Wait 3 seconds before navigating away
    } catch (err) {
      console.error("Failed to upload applications:", err);
      setErrorMessage("Failed to upload applications. Please try again.");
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
          {/* Header */}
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
            /* Upload Form */
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Job Profile Dropdown */}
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
                      <div className="text-gray-900">
                        {selectedJobProfile.job_profile_title}
                      </div>
                    ) : (
                      <div className="text-gray-500">
                        {loading
                          ? "Loading job profiles..."
                          : jobProfiles.length === 0
                          ? "No job profiles with vacancies available"
                          : "Select the Job Profile"}
                      </div>
                    )}
                  </button>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  </div>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && jobProfiles.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {jobProfiles.map((profile) => (
                        <button
                          key={profile.job_profile_id}
                          type="button"
                          onClick={() => handleSelectJobProfile(profile)}
                          className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                        >
                          <div className="text-gray-900 font-medium">
                            {profile.job_profile_title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {profile.department_name}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              </div>

              {/* File Upload Area */}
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

              {/* Selected Files List */}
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

              {/* Action Buttons */}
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
            /* Application Details Review */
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