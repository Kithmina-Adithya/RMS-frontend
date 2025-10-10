import React, { useState } from "react";
import api from "../../services/api";
import { authService } from "../../services/auth";

interface CloseVacancyModalProps {
  isOpen: boolean;
  onClose: () => void;
  vacancyId: number;
  vacancyTitle?: string;
  status: "Active" | "Upcoming";
  onSuccess?: () => void;
}

const CloseVacancyModal: React.FC<CloseVacancyModalProps> = ({
  isOpen,
  onClose,
  vacancyId,
  vacancyTitle,
  status,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    try {
      setLoading(true);
      const user = authService.getCurrentUser();
      const performedByUserId = user?.user_id || 300006;

      let response;

      if (status === "Active") {
        // Remove active vacancy
        response = await api.put("/vacancy/remove", {
          vacancy_id: vacancyId,
          performedByUserId,
        });
      } else if (status === "Upcoming") {
        // Delete upcoming vacancy
        response = await api.put("/vacancy/delete", {
          vacancy_id: vacancyId,
          performedByUserId,
        });
      }

      if (response?.data?.success) {
        console.log(
          status === "Active"
            ? "Vacancy removed successfully"
            : "Upcoming vacancy deleted successfully",
          response.data
        );
        if (onSuccess) onSuccess();
        onClose();
      } else {
        console.error("❌ Failed to process vacancy:", response?.data?.message);
      }
    } catch (error) {
      console.error("Error processing vacancy:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <div className="flex flex-col items-center text-center">
          <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
              <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900">
              Are you sure?
            </h3>
            <p className="text-gray-600 text-sm mb-2">
              {status === "Active"
                ? "Are you sure you want to remove this vacancy?"
                : "Are you sure you want to delete this vacancy? This action cannot be undone."}
            </p>
            {vacancyTitle && (
              <p className="text-gray-600 text-sm">
                All details regarding{" "}
                <span className="font-medium text-gray-800">
                  {vacancyTitle}
                </span>{" "}
                will be removed.
              </p>
            )}
          </div>

          <div className="flex gap-3 w-full">
            <button
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={onClose}
              disabled={loading}
            >
              No
            </button>
            <button
              className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors bg-red-500 hover:bg-red-600 disabled:opacity-50"
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? "Processing..." : "Yes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloseVacancyModal;