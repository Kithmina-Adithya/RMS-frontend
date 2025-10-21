import { useState } from "react";
import api from "../../services/api";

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
  vacancyId,
  onApprovalChange,
}: ApprovalModalProps) {
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!action) {
      setError("Please select an action");
      return;
    }

    if (action === "reject" && !reason.trim()) {
      setError("Please provide a reason for rejection");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        application_id: applicationId,
        vacancy_id: vacancyId,
        action: action === "approve" ? "Approved" : "Rejected",
        reason: action === "reject" ? reason : null,
      };

      const response = await api.post("/candidates/approval", payload);

      if (response.data?.success) {
        // Show success message and close modal
        alert(
          `Candidate ${action === "approve" ? "approved" : "rejected"} successfully!`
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
    <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">
            Approval Decision
          </h2>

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
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Action Selection */}
          <div className="space-y-3">
            <p className="font-semibold text-gray-800">Select Action</p>

            {/* Approve Option */}
            <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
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
                className="w-4 h-4"
              />
              <span className="ml-3 flex-1">
                <p className="font-medium text-gray-800">Approve</p>
                <p className="text-xs text-gray-600">Move to recruited stage</p>
              </span>
              <span className="text-2xl">✓</span>
            </label>

            {/* Reject Option */}
            <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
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
                className="w-4 h-4"
              />
              <span className="ml-3 flex-1">
                <p className="font-medium text-gray-800">Reject</p>
                <p className="text-xs text-gray-600">Remove from consideration</p>
              </span>
              <span className="text-2xl">✕</span>
            </label>
          </div>

          {/* Rejection Reason */}
          {action === "reject" && (
            <div className="space-y-2 animate-in fade-in">
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700">
                Reason for Rejection *
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please provide a reason for rejection..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={4}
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
            className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !action}
            className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors disabled:opacity-50 ${
              action === "approve"
                ? "bg-green-600 hover:bg-green-700"
                : action === "reject"
                ? "bg-red-600 hover:bg-red-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {loading ? "Processing..." : action === "approve" ? "Approve" : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}