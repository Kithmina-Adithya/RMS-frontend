import React, { useState } from "react";
import {Search} from "lucide-react";

interface AddDepartmentProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (department: { name: string; headName: string }) => void;
}

const AddDepartment: React.FC<AddDepartmentProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({ name: "", headName: "" });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = "Department Name is required";
    if (!formData.headName.trim()) newErrors.headName = "Department Head Name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
      setFormData({ name: "", headName: "" });
      setErrors({});
      onClose();

      // show toast AFTER closing
      setSuccessMsg("Department Added Successfully !");
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  const confirmCancel = () => {
    setFormData({ name: "", headName: "" });
    setErrors({});
    setShowCancelConfirm(false);
    onClose();

    
  };

  return (
    <>
      {/* Main Modal */}
      {isOpen && (
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 relative">

            {/* Title */}
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Add Department
            </h2>

            {/* Form */}
            <div className="space-y-4">
              {/* Department Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter department name"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              {/* Department Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                 Department Head Name
                </label>
                <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={formData.headName}
                  onChange={(e) => handleInputChange("headName", e.target.value)}
                  placeholder="Search Department Head Name"
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                    errors.headName ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.headName && (
                  <p className="text-red-500 text-sm mt-1">{errors.headName}</p>
                )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 mt-6">
              <button
                onClick={handleCancelClick}
                className="px-5 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
        <div className="bg-white p-6 rounded-xl shadow-lg w-96">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
              <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900">
              Are you sure?
            </h3>
            
            <p className="text-gray-600 text-center text-sm mb-6">
              Are you sure you want to cancel? All unsaved data will be lost.
            </p>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                No
              </button>
              <button
                onClick={confirmCancel}
                className="flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors bg-red-600 hover:bg-red-700 focus:ring-2 focus:ring-red-500"
              >
                Yes
              </button>
            </div>
          </div>
        </div> 
        </div>
      )}

      {/* Success Toast stays outside modal lifecycle */}
      

      {successMsg && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 flex items-center gap-3 min-w-[300px]">
            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-gray-900 font-medium">{successMsg}</span>
          </div>
        </div>
      )}

    </>
  );
};

export default AddDepartment;
