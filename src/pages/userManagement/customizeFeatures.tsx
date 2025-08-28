import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Search } from "lucide-react";

const CustomizeFeatures: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [features, setFeatures] = useState([
    { name: "Add Users", checked: true },
    { name: "Add Job Profiles", checked: true },
    { name: "Edit Users", checked: false },
    { name: "Add Departments", checked: true },
    { name: "Edit Departments", checked: true },
  ]);
  const [showConfirmSave, setShowConfirmSave] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="bg-white rounded-lg p-6 w-[500px] max-w-md">
        <h2 className="text-lg font-semibold mb-4">Customize Features for User {id}</h2>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by feature name"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none bg-gray-50"
            />
          </div>
        </div>

        <div className="space-y-4 mb-8 max-h-64 overflow-y-auto">
          {features.map((feature, index) => (
            <div key={feature.name} className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-700 font-medium">{feature.name}</span>
              <input
                type="checkbox"
                checked={feature.checked}
                onChange={() => {
                  const newFeatures = [...features];
                  newFeatures[index].checked = !newFeatures[index].checked;
                  setFeatures(newFeatures);
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={() => setShowConfirmSave(true)}
            className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
          >
            Save
          </button>
        </div>

        {showConfirmSave && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
            <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4">
              <h3 className="text-xl font-semibold mb-4 text-gray-900">Are you sure?</h3>
              <p className="text-gray-600 mb-8 text-sm">
                Save these custom settings for this user?
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg"
                  onClick={() => setShowConfirmSave(false)}
                >
                  No
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg"
                  onClick={() => {
                    setShowConfirmSave(false);
                    navigate(-1);
                  }}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomizeFeatures;
