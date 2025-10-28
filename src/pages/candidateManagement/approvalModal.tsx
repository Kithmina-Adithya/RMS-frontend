import { useState } from "react";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  applicationId: number;
  vacancyId: string | undefined;
  onApprovalChange: () => void;
}

export default function ApprovalModal({
  isOpen,
  onClose,
  candidateName,
  applicationId,
  onApprovalChange,
}: ApprovalModalProps) {
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUser = authService.getCurrentUser();

  const handleSubmit = async () => {
    if (!action) {
      setError("Please select an action");
      return;
    }

    if (action === "reject" && !reason.trim()) {
      setError("Please provide a reason for rejection");
      return;
    }

    if (!currentUser?.id) {
      setError("User not authenticated");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        application_id: applicationId,
        userId: currentUser.id,
        Status: action === "approve" ? "Approved" : "Not_approved",
        ...(action === "reject" && { rejectReason: reason.trim() }),
      };

      console.log("Submitting approval:", payload);

      const response = await api.post("/candidates/approval", payload);

      console.log("API Response:", response.data);

      if (response.data?.success) {
        alert(
          `Candidate ${
            action === "approve" ? "approved" : "rejected"
          } successfully!`
        );
        onApprovalChange();
        resetModal();
      } else {
        setError(response.data?.message || "Failed to process approval");
      }
    } catch (error: any) {
      console.error("Error processing approval:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to process approval";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setAction(null);
    setReason("");
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Approval Decision</h2>
          <button
            onClick={resetModal}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Candidate Info */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Candidate</p>
            <p className="font-semibold text-gray-800">{candidateName}</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto flex-shrink-0 text-red-400 hover:text-red-600"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Action Selection */}
          <div className="space-y-3">
            <p className="font-semibold text-gray-800">Select Action</p>

            {/* Approve Option */}
            <label
              className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
              style={{
                borderColor: action === "approve" ? "#10b981" : "#e5e7eb",
                backgroundColor: action === "approve" ? "#ecfdf5" : "#f9fafb",
              }}
            >
              <input
                type="radio"
                name="action"
                value="approve"
                checked={action === "approve"}
                onChange={() => {
                  setAction("approve");
                  setReason("");
                  setError(null);
                }}
                className="w-4 h-4 text-green-600 focus:ring-green-500"
                disabled={loading}
              />
              <span className="ml-3 flex-1">
                <p className="font-medium text-gray-800">Approve</p>
                <p className="text-xs text-gray-600">Move to recruited stage</p>
              </span>
              <span className="text-2xl">✓</span>
            </label>

            {/* Reject Option */}
            <label
              className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
              style={{
                borderColor: action === "reject" ? "#ef4444" : "#e5e7eb",
                backgroundColor: action === "reject" ? "#fef2f2" : "#f9fafb",
              }}
            >
              <input
                type="radio"
                name="action"
                value="reject"
                checked={action === "reject"}
                onChange={() => {
                  setAction("reject");
                  setError(null);
                }}
                className="w-4 h-4 text-red-600 focus:ring-red-500"
                disabled={loading}
              />
              <span className="ml-3 flex-1">
                <p className="font-medium text-gray-800">Reject</p>
                <p className="text-xs text-gray-600">
                  Remove from consideration
                </p>
              </span>
              <span className="text-2xl">✕</span>
            </label>
          </div>

          {/* Rejection Reason */}
          {action === "reject" && (
            <div className="space-y-2 animate-in fade-in">
              <label
                htmlFor="reason"
                className="block text-sm font-medium text-gray-700"
              >
                Reason for Rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={4}
                disabled={loading}
              />
              <p className="text-xs text-gray-500">
                This reason will be communicated to the candidate.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={resetModal}
            disabled={loading}
            className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !action}
            className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              action === "approve"
                ? "bg-green-600 hover:bg-green-700"
                : action === "reject"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Processing...
              </span>
            ) : action === "approve" ? (
              "Approve"
            ) : (
              "Reject"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
