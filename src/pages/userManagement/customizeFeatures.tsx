import React, { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";

interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  role_id?: number;
  role_name: string;
  jobRole?: string;
  job_profile_id?: number;
  department?: string;
  job_title: string;
}

interface CustomizeFeaturesProps {
  userId?: number | null;
  onClose?: () => void;
  onSave?: () => void;
}

interface Feature {
  id: string;
  feature_name: string;
  checked: boolean;
}

const CustomizeFeatures: React.FC<CustomizeFeaturesProps> = ({
  userId: propUserId,
  onClose: propOnClose,
  onSave: propOnSave,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setHasUnsavedChanges } = useUnsavedChangesContext();

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [originalFeatures, setOriginalFeatures] = useState<Feature[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const isRouteComponent = !propUserId && !propOnClose && !propOnSave;
  const userId = isRouteComponent ? (id ? parseInt(id, 10) : null) : propUserId;

  // Fetch features + user info
  useEffect(() => {
    const fetchFeatures = async () => {
      if (!userId) return;

      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        const jobRoleRes = await api.get("/job-profiles", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const jobRoles = jobRoleRes.data.success ? jobRoleRes.data.data : [];

        const res = await api.get(`/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          const userData = res.data.data;
          const matchedJobRole =
            jobRoles.find(
              (jr: any) =>
                jr.job_profile_id === userData.job_profile_id ||
                jr.job_title === userData.jobRole
            )?.job_title ||
            userData.jobRole ||
            userData.job_title ||
            "";

          setSelectedUser({
            ...userData,
            role: userData.role || userData.role_name || "",
            jobRole: matchedJobRole,
            department: userData.department || userData.department_name || "",
          });
        }

        const allRes = await api.get(`/features`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const allFeatures = Array.isArray(allRes.data.data)
          ? allRes.data.data
          : [];

        const userRes = await api.get(`/features/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const userFeatureIds: string[] = Array.isArray(userRes.data.data)
          ? userRes.data.data.map((f: any) => String(f.id || f.feature_id))
          : [];

        const mappedFeatures: Feature[] = allFeatures.map(
          (f: any, index: any) => ({
            id: String(f.id || f.feature_id || index),
            feature_name: f.feature_name || "Unnamed Feature",
            checked: userFeatureIds.includes(String(f.id || f.feature_id)),
          })
        );

        setFeatures(mappedFeatures);
        setOriginalFeatures(mappedFeatures);
      } catch (err: any) {
        console.error("Error fetching features:", err);
        setError(err.response?.data?.message || "Failed to fetch features");
      }
    };

    fetchFeatures();
  }, [userId]);

  // Detect unsaved changes
  const checkForChanges = (newFeatures: Feature[]) => {
    const changed =
      JSON.stringify(newFeatures) !== JSON.stringify(originalFeatures);
    setHasChanges(changed);
    setHasUnsavedChanges(changed);
  };

  // Toggle checkbox
  const handleFeatureToggle = (featureId: string) => {
    setFeatures((prevFeatures) => {
      const updated = prevFeatures.map((f) =>
        f.id === featureId ? { ...f, checked: !f.checked } : f
      );
      checkForChanges(updated);
      return updated;
    });
  };

  // Save
  const handleSaveFeatures = async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setError("No logged-in user found");
        return;
      }

      const loggedInUser = JSON.parse(storedUser);
      if (!loggedInUser?.id) {
        setError("Could not determine performedByUserId");
        return;
      }

      const selectedFeatureIds = features
        .filter((f) => f.checked)
        .map((f) => f.id);

      const payload = {
        userId,
        featureIds: selectedFeatureIds,
        performedByUserId: loggedInUser.id,
      };

      await api.post("/features/assign/user", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setHasUnsavedChanges(false);
      setOriginalFeatures(features);
      setHasChanges(false);
      setSuccessMessage("Custom permission updated successfully!");
      setTimeout(() => {
        setSuccessMessage("");
        if (isRouteComponent) navigate("/users");
        else if (propOnSave) propOnSave();
      }, 3000);
    } catch (err: any) {
      console.error("Error saving features:", err);
      setError(err.response?.data?.message || "Failed to save features");
    } finally {
      setLoading(false);
    }
  };

  // Cleanup unsaved changes on unmount
  useEffect(() => {
    return () => setHasUnsavedChanges(false);
  }, [setHasUnsavedChanges]);

  const content = (
    <>
      {error && (
        <div
          className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-red-100 border-l-4 border-red-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-11h2v4h-2V7zm0 6h2v2h-2v-2z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInOut {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { transform: translateY(0); opacity: 1; }
          90% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
      `}</style>

      {successMessage && (
        <div className="fixed top-0 left-0 right-0 z-50">
          <div
            className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full"
            style={{ animation: "slideInOut 3s forwards" }}
          >
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <svg
                className="w-4 h-4 text-gray-900 font-medium"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {isRouteComponent && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Customize Features
          </h1>
          <p className="text-gray-600">
            Manage feature permissions for the selected user.
          </p>
          <br />

          {selectedUser && (
            <div className="mb-6 p-4 bg-white rounded-lg shadow border border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-700">
                <p>
                  <span className="font-medium">Name:</span> {selectedUser.name}
                </p>
                <p>
                  <span className="font-medium">Email:</span>{" "}
                  {selectedUser.email}
                </p>
                {selectedUser.department && (
                  <p>
                    <span className="font-medium">Department:</span>{" "}
                    {selectedUser.department}
                  </p>
                )}
                <p>
                  <span className="font-medium">Role:</span> {selectedUser.role}
                </p>
                <p>
                  <span className="font-medium">Job Role:</span>{" "}
                  {selectedUser.jobRole}
                </p>
              </div>
            </div>
          )}

          {hasChanges && (
            <div className="mb-4 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setFeatures(originalFeatures);
                  setHasChanges(false);
                  setHasUnsavedChanges(false);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFeatures}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by feature name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                  focus:ring-2 focus:ring-blue-400 focus:border-blue-400 
                  outline-none ${
                    isRouteComponent ? "w-full max-w-md" : "w-[300px]"
                  }`}
          />
        </div>
      </div>

      {/* Filtered Feature List */}
      <div className={`mb-20 ${isRouteComponent ? "min-h-96" : "min-h-80"}`}>
        <div
          className={`gap-x-10 gap-y-10 ${
            isRouteComponent
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "grid grid-cols-2"
          }`}
        >
          {features
            .filter((feature) =>
              feature.feature_name
                .toLowerCase()
                .includes(searchTerm.toLowerCase())
            )
            .map((feature, index) => (
              <div
                key={feature.id || index}
                className="flex items-center justify-between py-2 px-3 group border-b border-gray-200"
              >
                <span
                  className={`text-sm font-medium ${
                    feature.checked ? "text-gray-700" : "text-gray-400"
                  }`}
                >
                  {feature.feature_name}
                </span>
                <button
                  onClick={() => handleFeatureToggle(feature.id)}
                  className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                    feature.checked
                      ? "bg-blue-500 hover:bg-blue-600"
                      : "bg-white border border-gray-300"
                  }`}
                >
                  {feature.checked && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 
                    8a1 1 0 01-1.414 0l-4-4a1 
                    1 0 011.414-1.414L8 12.586l7.293-7.293a1 
                    1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              </div>
            ))}

          {/* No results */}
          {features.filter((feature) =>
            feature.feature_name
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
          ).length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-8">
              <p>No matching features found</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation */}
      {showConfirmSave && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
          <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <span className="text-yellow-500 text-3xl font-bold">!</span>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Are you sure?
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to save these custom settings? Changes
                will overwrite the current configuration.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  onClick={() => setShowConfirmSave(false)}
                  disabled={loading}
                >
                  No
                </button>
                <button
                  className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                  onClick={async () => {
                    await handleSaveFeatures();
                    setShowConfirmSave(false);
                  }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    "Yes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Return content with appropriate wrapper
  if (isRouteComponent) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg p-6 shadow-sm">{content}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/20 z-50">
      <div className="bg-white rounded-lg p-6 w-[500px] mx-4 mb-10 gap-y-8 flex flex-col relative">
        {content}
      </div>
    </div>
  );
};

export default CustomizeFeatures;
