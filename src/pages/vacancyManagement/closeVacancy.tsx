import React from "react";

interface CloseVacancyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  vacancyTitle?: string;
  loading?: boolean;
}

const CloseVacancyModal: React.FC<CloseVacancyModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  vacancyTitle,
  loading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <div className="flex flex-col items-center text-center">
          {/* Content section with border */}
          <div className="border border-gray-100 rounded-lg p-6 mb-6 w-full bg-white shadow-md">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4 mx-auto">
            <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900">
               Are you sure?
            </h3>
            <p className="text-gray-600 text-sm mb-2">
              Are you sure you want to remove this vacancy?
            </p>
            
            <p className="text-gray-600 text-sm">
              All details regarding {vacancyTitle && (
              <>
                {vacancyTitle} 
              </>
            )} vacancy will be removed.
            </p>
          </div>

          {/* Button section */}
          <div className="flex gap-3 w-full">
            <button
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors bg-red-500 hover:bg-red-600 disabled:opacity-50"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "Removing..." : "Remove"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloseVacancyModal;