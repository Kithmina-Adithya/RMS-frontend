import React from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  jobRole: string;
  department: string;
  status: "Active" | "Deactivate";
  avatar: string;
};

interface ActivateDeactivateUserProps {
  userId: number;
  users: User[];
  onClose: () => void;
  onUserStatusUpdate: (userId: number, newStatus: "Active" | "Deactivate") => void;
}

const ActivateDeactivateUser: React.FC<ActivateDeactivateUserProps> = ({
  userId,
  users,
  onClose,
  onUserStatusUpdate,
}) => {
  const user = users.find((u) => u.id === userId);
  if (!user) return null;

  const isDeactivating = user.status === "Active";

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
            <span className="text-yellow-500 text-2xl font-semibold">!</span>
          </div>
          <h3 className="text-lg font-semibold mb-2 text-gray-900">Are you sure?</h3>
          <p className="text-gray-600 text-sm mb-6">
            {isDeactivating
              ? "Are you sure you want to deactivate this user? They will lose access immediately."
              : "Are you sure you want to activate this user? They will regain access immediately."}
          </p>
          <div className="flex gap-3 w-full">
            <button
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={onClose}
            >
              No
            </button>
            <button
              className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                isDeactivating
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
              onClick={() => onUserStatusUpdate(user.id, isDeactivating ? "Deactivate" : "Active")}
            >
              Yes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivateDeactivateUser;
