import React, { useState } from "react";
import { Search } from "lucide-react";

interface CustomizeFeaturesProps {
  onClose: () => void;
  onSave: () => void;
}

const CustomizeFeatures: React.FC<CustomizeFeaturesProps> = ({ onClose, onSave }) => {
  const [features, setFeatures] = useState([
    { name: "Add Users", checked: true },
    { name: "Add Job Profiles", checked: true },
    { name: "Edit Users", checked: false },
    { name: "Add Departments", checked: true },
    { name: "Edit Departments", checked: true },
  ]);
  const [showConfirmSave, setShowConfirmSave] = useState(false);


  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
      <div className="bg-white rounded-lg p-6 w-[500px] max-w-md mx-4">
        {/* Search Input */}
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

        {/* Feature Checklist */}
        <div className="space-y-4 mb-8 max-h-64 overflow-y-auto">
          {features.map((feature, index) => (
            <div
              key={feature.name}
              className="flex items-center justify-between py-2"
            >
              <span className="text-sm text-gray-700 font-medium">{feature.name}</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={feature.checked}
                  onChange={() => {
                    const newFeatures = [...features];
                    newFeatures[index].checked = !newFeatures[index].checked;
                    setFeatures(newFeatures);
                  }}
                  className="sr-only"
                  id={`feature-${index}`}
                />
                <label
                  htmlFor={`feature-${index}`}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${
                    feature.checked
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-white border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {feature.checked && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </label>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => setShowConfirmSave(true)}
            className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
          >
            Save
          </button>
        </div>

       {/* Confirmation Modal */}
{showConfirmSave && (
  <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
    <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4">
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
          <span className="text-yellow-500 text-3xl font-bold">!</span>
        </div>
        <h3 className="text-xl font-semibold mb-4 text-gray-900">
          Are you sure ?
        </h3>
        <p className="text-gray-600 mb-8 text-sm leading-relaxed">
          Are you sure you want to save these custom settings? Changes will overwrite the current configuration.
        </p>
        <div className="flex gap-4 w-full">
          <button
            className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
            onClick={() => setShowConfirmSave(false)}
          >
            No
          </button>
          <button
            className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
            onClick={() => {
              // Close confirmation
              setShowConfirmSave(false);
              // Trigger save (parent handler)
              onSave();
              // Close the CustomizeFeatures modal
              onClose();
            }}
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      </div>
    </div>
  );
};

export default CustomizeFeatures;