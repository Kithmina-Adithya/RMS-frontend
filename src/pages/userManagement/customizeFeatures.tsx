import React, { useState, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import axios from "axios";

interface CustomizeFeaturesProps {
  userId: number | null; // Selected user ID
  onClose: () => void;
  onSave: () => void;
}

interface Feature {
  id: string;
  feature_name: string;
  checked: boolean;
}

const CustomizeFeatures: React.FC<CustomizeFeaturesProps> = ({
  userId,
  onClose,
  onSave,
}) => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Feature[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch features for the selected user
  useEffect(() => {
    const fetchFeatures = async () => {
      if (!userId) return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          setError("No authentication token found");
          return;
        }

        // Fetch all available features
        const allRes = await axios.get(
          `http://localhost:4001/api/v1/features`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const allFeatures = Array.isArray(allRes.data.data)
          ? allRes.data.data
          : [];

        // Fetch selected user's features
        const userRes = await axios.get(
          `http://localhost:4001/api/v1/features/user/${userId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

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
      } catch (err: any) {
        console.error("Error fetching features:", err);
        setError(err.response?.data?.message || "Failed to fetch features");
      } finally {
        setLoading(false);
      }
    };

    fetchFeatures();
  }, [userId]);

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
      const response = await axios.get(
        `http://localhost:4001/api/v1/features/search?q=${encodeURIComponent(
          query
        )}`,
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
    setFeatures((prevFeatures) =>
      prevFeatures.map((feature) =>
        feature.id === featureId
          ? { ...feature, checked: !feature.checked }
          : feature
      )
    );
  };

  // Save features
  // Save features
const handleSave = async () => {
  if (!userId) return;
  

  setLoading(true);
  setError(null);

  try {
    const token = localStorage.getItem("authToken");
    
    if (!token) {
      setError("No authentication token found");
      return;
    }

    // Get logged-in user (performer)
    const storedUser = localStorage.getItem("user");

    if(!storedUser){
      setError("No logged-in user found");
      return;
    }
    const loggedInUser = storedUser ? JSON.parse(storedUser) : null;

    if (!loggedInUser?.id) {
      setError("Could not determine performedByUserId");
      return;
    }

    // Only send checked features
    const selectedFeatureIds = features
      .filter((f) => f.checked)
      .map((f) => f.id);

      const payload = {
        userId,
        featureIds: selectedFeatureIds,
        performedByUserId: loggedInUser.id, 
      };

    // Send API request
    console.log("Assigning features payload:", payload);

    await axios.post(
      "http://localhost:4001/api/v1/features/assign/user",
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );


    onSave(); // refresh parent
    onClose();
  } catch (err: any) {
    console.error("Error saving features:", err);
    setError(err.response?.data?.message || "Failed to save features");
  } finally {
    setLoading(false);
  }
};


  const checkedFeatures = features.filter((f) => f.checked);

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
      <div className="bg-white rounded-lg p-6 w-[500px] mx-4 mb-10 gap-y-8 flex flex-col relative">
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
              className="w-[300px] pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                         focus:ring-2 focus:ring-blue-400 focus:border-blue-400 
                         outline-none"
            />
            {searchLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
              </div>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <div className="absolute top-full left-0 w-[300px] mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto z-10">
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
        <div className="mb-20 max-h-80 overflow-y-auto ">
          <div className="grid grid-cols-2 gap-x-10 gap-y-10">
            {checkedFeatures.length > 0
              ? checkedFeatures.map((feature, index) => (
                  <div
                    key={feature.id || index}
                    className="flex items-center justify-between py-2 px-3 group border-b border-gray-200"
                  >
                    <span className="text-sm text-gray-700 font-medium">
                      {feature.feature_name}
                    </span>
                    <button
                      onClick={() => handleFeatureToggle(feature.id)}
                      className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center hover:bg-blue-600 transition-colors"
                    >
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
                    </button>
                  </div>
                ))
              : null}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={() => setShowConfirmSave(true)}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              `Save`
            )}
          </button>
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
                      await handleSave();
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
      </div>
    </div>
  );
};

export default CustomizeFeatures;
