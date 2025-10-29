import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, AlertCircle } from "lucide-react";

type ApplicationDetail = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  fileName: string;
  isDuplicate?: boolean;
};

type ApplicationDetailsReviewProps = {
  jobProfileTitle: string;
  applications: ApplicationDetail[];
  onPrevious: () => void;
  onCancel: () => void;
  onSaveAll: (applications: ApplicationDetail[]) => void;
  loading?: boolean;
};

const ApplicationDetailsReview = ({
  jobProfileTitle,
  applications: initialApplications,
  onPrevious,
  onCancel,
  onSaveAll,
  loading = false,
}: ApplicationDetailsReviewProps) => {
  const [applications, setApplications] =
    useState<ApplicationDetail[]>(initialApplications);
  const [currentPage, setCurrentPage] = useState(1);
  const [validationErrors, setValidationErrors] = useState<Set<string>>(
    new Set()
  );

  const itemsPerPage = 9; // 3 columns x 3 rows

  const handleInputChange = (
    id: string,
    field: keyof ApplicationDetail,
    value: string
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id ? { ...app, [field]: value } : app
      )
    );

    // Clear validation error for this field when user starts typing
    setValidationErrors((prev) => {
      const newErrors = new Set(prev);
      newErrors.delete(`${id}-${field}`);
      return newErrors;
    });
  };

  const validateApplications = (): boolean => {
    const errors = new Set<string>();
    let isValid = true;

    applications.forEach((app) => {
      if (!app.name?.trim()) {
        errors.add(`${app.id}-name`);
        isValid = false;
      }
      if (!app.email?.trim()) {
        errors.add(`${app.id}-email`);
        isValid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email)) {
        errors.add(`${app.id}-email`);
        isValid = false;
      }
      if (!app.phoneNumber?.trim()) {
        errors.add(`${app.id}-phoneNumber`);
        isValid = false;
      }
    });

    setValidationErrors(errors);
    return isValid;
  };

  const handleSaveAll = () => {
    if (!validateApplications()) {
      return;
    }
    onSaveAll(applications);
  };

  // Pagination logic
  const totalPages = Math.ceil(applications.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedApplications = applications.slice(startIdx, endIdx);

  const duplicateCount = applications.filter((app) => app.isDuplicate).length;
  const emptyFieldCount = applications.filter(
    (app) => !app.name?.trim() || !app.email?.trim() || !app.phoneNumber?.trim()
  ).length;

  const getPageNumbers = (current: number, total: number) => {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];

    for (let i = 1; i <= total; i++) {
      if (
        i === 1 ||
        i === total ||
        (i >= current - delta && i <= current + delta)
      ) {
        range.push(i);
      }
    }

    let lastPage = 0;
    range.forEach((page) => {
      if (lastPage && page - lastPage > 1) rangeWithDots.push("...");
      rangeWithDots.push(page);
      lastPage = page;
    });

    return rangeWithDots;
  };

  return (
    <div className="space-y-6">
      {/* Job Profile Info */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Selected Job Profile</p>
            <p className="text-lg font-bold text-gray-900">{jobProfileTitle}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Applications</p>
            <p className="text-lg font-bold text-gray-900">
              {applications.length}
            </p>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {duplicateCount > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-800">
                {duplicateCount} possible duplicate application(s) detected
              </p>
              <p className="text-sm text-yellow-700 mt-1">
                These may already exist in the system. Review carefully before saving.
              </p>
            </div>
          </div>
        </div>
      )}

      {emptyFieldCount > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">
                {emptyFieldCount} application(s) have missing information
              </p>
              <p className="text-sm text-red-700 mt-1">
                Please fill in all required fields (Name, Email, Phone Number) before saving.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <button
            onClick={onPrevious}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Add more applications
          </button>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={loading}
              className="px-6 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAll}
              disabled={loading || emptyFieldCount > 0}
              className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? "Saving..." : "Save All"}
            </button>
          </div>
        </div>
      </div>

      {/* Application Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedApplications.map((app) => {
          const hasNameError = validationErrors.has(`${app.id}-name`);
          const hasEmailError = validationErrors.has(`${app.id}-email`);
          const hasPhoneError = validationErrors.has(`${app.id}-phoneNumber`);
          const hasErrors = hasNameError || hasEmailError || hasPhoneError;

          return (
            <div
              key={app.id}
              className={`bg-white border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${
                hasErrors
                  ? "border-red-400 bg-red-50"
                  : app.isDuplicate
                  ? "border-yellow-400 bg-yellow-50"
                  : "border-gray-200"
              }`}
            >
              {/* Alerts */}
              {hasErrors && (
                <div className="mb-3 flex items-center gap-2 bg-red-100 px-3 py-2 rounded border border-red-300">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-red-700">
                    Missing required fields
                  </span>
                </div>
              )}

              {app.isDuplicate && !hasErrors && (
                <div className="mb-3 flex items-center gap-2 bg-yellow-100 px-3 py-2 rounded border border-yellow-300">
                  <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-yellow-700">
                    Possible duplicate
                  </span>
                </div>
              )}

              {/* File Name Header */}
              <div
                className={`mb-4 pb-3 border-b ${
                  hasErrors
                    ? "border-red-200"
                    : app.isDuplicate
                    ? "border-yellow-200"
                    : "border-gray-200"
                }`}
              >
                <p
                  className={`text-xs font-medium truncate ${
                    hasErrors
                      ? "text-red-700"
                      : app.isDuplicate
                      ? "text-yellow-700"
                      : "text-gray-500"
                  }`}
                  title={app.fileName}
                >
                  {app.fileName}
                </p>
              </div>

              {/* Name Field */}
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={app.name}
                  onChange={(e) =>
                    handleInputChange(app.id, "name", e.target.value)
                  }
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none ${
                    validationErrors.has(`${app.id}-name`)
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="Enter full name"
                />
                {validationErrors.has(`${app.id}-name`) && (
                  <p className="text-xs text-red-600 mt-1">Name is required</p>
                )}
              </div>

              {/* Email Field */}
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={app.email}
                  onChange={(e) =>
                    handleInputChange(app.id, "email", e.target.value)
                  }
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none ${
                    hasEmailError
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="Enter email address"
                />
                {hasEmailError && (
                  <p className="text-xs text-red-600 mt-1">
                    Valid email is required
                  </p>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={app.phoneNumber}
                  onChange={(e) =>
                    handleInputChange(app.id, "phoneNumber", e.target.value)
                  }
                  className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none ${
                    hasPhoneError
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="Enter phone number"
                />
                {hasPhoneError && (
                  <p className="text-xs text-red-600 mt-1">
                    Phone number is required
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-6 py-4 flex items-center justify-between border border-gray-200 rounded-lg shadow-sm">
          {/* Previous Button */}
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </button>

          {/* Page Numbers */}
          <div className="flex gap-1">
            {getPageNumbers(currentPage, totalPages).map((page, idx) =>
              page === "..." ? (
                <span key={idx} className="px-3 py-2 text-sm text-gray-400">
                  ...
                </span>
              ) : (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(page as number)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              )
            )}
          </div>

          {/* Next Button */}
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ApplicationDetailsReview;