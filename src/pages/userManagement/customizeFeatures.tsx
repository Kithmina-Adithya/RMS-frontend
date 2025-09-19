import React, { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";


interface User {
  id: number;
  name: string;
  email: string;
  role?: string; // role name if API provides it
  role_id?: number;
  role_name: string; // role ID if API only gives ID
  jobRole?: string; // job role name if API provides it
  job_profile_id?: number; // job role ID if API only gives ID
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
  // Route parameters for when used as a route component
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const isRouteComponent = !propUserId && !propOnClose && !propOnSave;
  const userId = isRouteComponent ? (id ? parseInt(id, 10) : null) : propUserId;

  const handleClose = () => {
    if (isRouteComponent) {
      navigate("/users");
    } else if (propOnClose) {
      propOnClose();
    }
  };

  const handleSave = () => {
    if (isRouteComponent) {
      navigate("/users");
    } else if (propOnSave) {
      propOnSave();
    }
  };

  const [features, setFeatures] = useState<Feature[]>([]);
  const [originalFeatures, setOriginalFeatures] = useState<Feature[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Feature[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [successMessage, setSuccessMessage] = useState("");

  //unsaved changes context for page shifting notification
  const { setHasUnsavedChanges } = useUnsavedChangesContext();


  const [, setJobRoles] = useState<
    { job_profile_id: number; job_title: string }[]
  >([]);
  // Fetch features for the selected user
  useEffect(() => {
    const fetchFeatures = async () => {
      if (!userId) return;

      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        // 1. Fetch job roles
        const jobRoleRes = await api.get("/job-profiles", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (jobRoleRes.data.success) {
          setJobRoles(jobRoleRes.data.data);
        }

        const res = await api.get(`/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          const userData = res.data.data;

          const matchedJobRole =
            jobRoleRes.data.data.find(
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
      } catch (err) {
        console.error("Error fetching user details:", err);
      }

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          setError("No authentication token found");
          return;
        }

        // Fetch all available features
        const allRes = await api.get(`/features`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const allFeatures = Array.isArray(allRes.data.data)
          ? allRes.data.data
          : [];

        // Fetch selected user's features
        const userRes = await api.get(`/features/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const userFeatureIds: string[] = Array.isArray(userRes.data.data)
          ? userRes.data.data.map((f: any) => String(f.id || f.feature_id))
          : [];

        const mappedFeatures: Feature[] = allFeatures.map(
          (f: any, index: any) => ({
            id: String(f.id || f.feature_id || index), // fallback
            feature_name: f.feature_name || "Unnamed Feature",
            checked: userFeatureIds.includes(String(f.id || f.feature_id)),
          })
        );

        setFeatures(mappedFeatures);
        setOriginalFeatures(mappedFeatures);
      } catch (err: any) {
        console.error("Error fetching features:", err);
        setError(err.response?.data?.message || "Failed to fetch features");
      } finally {
        setLoading(false);
      }
    };

    fetchFeatures();
  }, [userId]);

  // Check for changes between current and original features
  const checkForChanges = (newFeatures: Feature[]) => {
    const changed = JSON.stringify(newFeatures) !== JSON.stringify(originalFeatures);
    setHasChanges(changed);
    setHasUnsavedChanges(changed); // Update context
  };
  

  // Search features from backend
  const searchFeatures = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    setSearchLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      // Search backend for features matching the query
      const response = await api.get(
        `/features/search?q=${encodeURIComponent(query)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const searchFeatures = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      // Map search results and preserve checked state from our local features
      const mappedSearchResults: Feature[] = searchFeatures.map(
        (f: any, index: any) => {
          const featureId = String(f.id || f.feature_id || index);
          const existingFeature = features.find(
            (existing) => existing.id === featureId
          );

          return {
            id: featureId,
            feature_name: f.feature_name,
            checked: existingFeature ? existingFeature.checked : false,
          };
        }
      );

      setSearchResults(mappedSearchResults);
      setShowDropdown(true);
    } catch (err: any) {
      console.error("Error searching features:", err);
      // If search endpoint doesn't exist, fallback to local filtering
      const filtered = features.filter((f) =>
        f.feature_name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(filtered);
      setShowDropdown(true);
    } finally {
      setSearchLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchFeatures(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, features]);

  // Handle clicks outside dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Toggle checkbox from dropdown
  const handleFeatureToggleFromSearch = (featureId: string) => {
    // Update both the main features array and search results
    setFeatures((prevFeatures) => {
      const updatedFeatures = [...prevFeatures];
      const existingIndex = updatedFeatures.findIndex(
        (f) => f.id === featureId
      );

      if (existingIndex >= 0) {
        // Feature exists, toggle it
        updatedFeatures[existingIndex] = {
          ...updatedFeatures[existingIndex],
          checked: !updatedFeatures[existingIndex].checked,
        };
      } else {
        // Feature doesn't exist in main array, add it
        const searchFeature = searchResults.find((f) => f.id === featureId);
        if (searchFeature) {
          updatedFeatures.push({
            ...searchFeature,
            checked: true,
          });
        }
      }

      return updatedFeatures;
    });

    // Update search results to reflect the change
    setSearchResults((prev) =>
      prev.map((feature) =>
        feature.id === featureId
          ? { ...feature, checked: !feature.checked }
          : feature
      )
    );
  };

  // Toggle checkbox from main list
  const handleFeatureToggle = (featureId: string) => {
    setFeatures((prevFeatures) => {
      const updated = prevFeatures.map((f) =>
        f.id === featureId ? { ...f, checked: !f.checked } : f
      );
      checkForChanges(updated);
      return updated;
    });
  };

  // Save features
  // Save features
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

      setHasUnsavedChanges(false);// Clear unsaved changes in context
      setOriginalFeatures(features);
      setHasChanges(false);
      setSuccessMessage("Custom permission updated successfully!");
      setTimeout(() => {
        setSuccessMessage("");
        handleSave();
      }, 3000);
    } catch (err: any) {
      console.error("Error saving features:", err);
      setError(err.response?.data?.message || "Failed to save features");
    } finally {
      setLoading(false);
    }
  };

  // Clear unsaved changes on unmount
  useEffect(() => {
    return () => {
      setHasUnsavedChanges(false);
    };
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
            <div className="flex-1">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Animation CSS */}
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
            <div className="flex-shrink-0">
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
            </div>
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Header for route usage */}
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
                  <span className="font-medium">Role:</span>{" "}
                  {selectedUser.role || `ID: ${selectedUser.role_name}`}
                </p>
                <p>
                  <span className="font-medium">Job Role:</span>{" "}
                  {selectedUser.jobRole || `ID: ${selectedUser.job_title}`}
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

      {/* Search with Autocomplete */}
      <div className="mb-6 relative" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search by feature name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm && setShowDropdown(true)}
            className={`pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                       focus:ring-2 focus:ring-blue-400 focus:border-blue-400 
                       outline-none ${
                         isRouteComponent ? "w-full max-w-md" : "w-[300px]"
                       }`}
          />
          {searchLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
            </div>
          )}
        </div>

        {/* Autocomplete Dropdown */}
        {showDropdown && searchResults.length > 0 && (
          <div
            className={`absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto z-10 ${
              isRouteComponent ? "w-full max-w-md" : "w-[300px]"
            }`}
          >
            {searchResults.map((feature, index) => (
              <div
                key={feature.id || index}
                className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer"
                onClick={() => handleFeatureToggleFromSearch(feature.id)}
              >
                <span className="text-sm text-gray-700 font-medium flex-1">
                  {feature.feature_name}
                </span>
                <div
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                    feature.checked
                      ? "bg-blue-500 border-blue-500"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {feature.checked && (
                    <svg
                      className="w-2.5 h-2.5 text-white"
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Features */}
      {/* Selected Features */}
      <div className={`mb-20 ${isRouteComponent ? "min-h-96" : "min-h-80"}`}>
        <div
          className={`gap-x-10 gap-y-10 ${
            isRouteComponent
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "grid grid-cols-2"
          }`}
        >
          {features.length > 0 ? (
            features.map((feature, index) => (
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
            ))
          ) : (
            <div className="col-span-full text-center text-gray-500 py-8">
              <p>No features available</p>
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
