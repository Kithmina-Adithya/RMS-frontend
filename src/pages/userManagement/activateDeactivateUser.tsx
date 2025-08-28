import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ActivateDeactivateUser: React.FC = () => {
  const navigate = useNavigate();
  useParams<{ id: string; }>();
  const [isActive, setIsActive] = useState(true);

  const handleConfirm = () => {
    setIsActive(!isActive);
    navigate(-1);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-96">
        <h3 className="text-lg font-semibold mb-2 text-gray-900">Are you sure?</h3>
        <p className="text-gray-600 text-center text-sm mb-6">
          {isActive
            ? "Are you sure you want to deactivate this user? They will lose access immediately."
            : "Are you sure you want to activate this user? They will regain access immediately."}
        </p>
        <div className="flex gap-3 w-full">
          <button
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            onClick={() => navigate(-1)}
          >
            No
          </button>
          <button
            className={`flex-1 px-4 py-2 rounded-lg text-white font-medium ${isActive ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600"}`}
            onClick={handleConfirm}
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivateDeactivateUser;
