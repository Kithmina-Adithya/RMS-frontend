import React, { useState } from "react";
import api from "../../services/api";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  jobRole: string;
  department: string;
  status: "Active" | "Deactive";
  avatar: string;
};

interface ActivateDeactivateUserProps {
  userId: number;
  users: User[];
  onClose: () => void;
  onUserStatusUpdate: (
    userId: number,
    newStatus: "Active" | "Deactive"
  ) => void;
}

const ActivateDeactivateUser: React.FC<ActivateDeactivateUserProps> = ({
  userId,
  users,
  onClose,
  onUserStatusUpdate,
}) => {
  const [loading, setLoading] = useState(false);
  const user = users.find((u) => u.id === userId);
  if (!user) return null;

  const isDeactivating = user.status === "Active";

  const handleUpdateStatus = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("authToken");
      if (!token) {
        return;
      }

      // Get logged-in user from localStorage
      const loggedUserString = localStorage.getItem("user");
      if (!loggedUserString) {
        return;
      }
      const loggedUser = JSON.parse(loggedUserString);
      const performedByUserId = loggedUser.id;

      const newStatus = isDeactivating ? "Deactive" : "Active";
      const is_active = newStatus === "Active";

      const response = await api.put(
        `/users/${user.id}`,
        {
          id: user.id,
          is_active,
          performedByUserId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("API Response:", response.data);
      onUserStatusUpdate(user.id, newStatus);
      onClose();
    } catch (error: any) {
      console.error(
        "Error updating user status:",
        error.response?.data || error.message
      );
      alert(
        error.response?.data?.message ||
          "Failed to update user status. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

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
            <p className="text-gray-600 text-sm mb-6">
              {isDeactivating
                ? "Are you sure you want to deactivate this user? They will lose access immediately."
                : "Are you sure you want to activate this user? They will regain access immediately."}
            </p>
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
              className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                isDeactivating
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
              onClick={handleUpdateStatus}
              disabled={loading}
            >
              {loading ? "Yes" : "Yes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivateDeactivateUser;
