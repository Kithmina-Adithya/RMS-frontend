import React, { useState, useEffect } from "react";
import { Search, ChevronDown } from "lucide-react";
import notFound from "../assets/images/assignFeatures/NotFound.png";
import api from "../services/api";
import { useUnsavedChangesContext } from "../components/UnsavedChangesContext";

// Define role keys
type RoleKey = "departmentHead" | "hrHead" | "admin" | "departmentUser";

// Define feature type (from backend)
type Feature = {
  feature_id: string;
  feature_name: string;
  is_active: boolean;
};

// Define permissions type for each feature
type Permissions = {
  [featureId: string]: {
    [key in RoleKey]: boolean;
  };
};

// Map frontend keys → backend role IDs
const roleIdMap: Record<RoleKey, number> = {
  admin: 1,
  hrHead: 2,
  departmentHead: 3,
  departmentUser: 4,
};

const AssignFeaturesContent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [filteredFeatures, setFilteredFeatures] = useState<Feature[]>([]);
  const [permissions, setPermissions] = useState<Permissions>({});
  const [originalPermissions, setOriginalPermissions] = useState<Permissions>(
    {}
  );
  const [hasChanges, setHasChanges] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<boolean>(false);

  // Unsaved changes context
  const { setHasUnsavedChanges, showModal, setShowModal, pendingNavigation, setPendingNavigation } = useUnsavedChangesContext();
  useEffect(() => {
    setHasUnsavedChanges(hasChanges);
  }, [hasChanges, setHasUnsavedChanges]);

  // Handlers for unsaved changes modal
  const handleStay = () => {
    setShowModal(false);
    setPendingNavigation(null);
  };
  const handleLeave = () => {
    
    setHasUnsavedChanges(false);
    setShowModal(false);
    if (pendingNavigation) {
      pendingNavigation();
    }
    setPendingNavigation(null);
  };

  const ITEMS_PER_PAGE = 20;

  // Fetch all features + assigned features per role
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("authToken");

        // 1. Get all features
        const featuresRes = await api.get(
          "/features",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const featureData: Feature[] = featuresRes.data.data;
        setFeatures(featureData);
        setFilteredFeatures(featureData);

        // 2. Initialize permissions object
        const initialPermissions: Permissions = {};
        featureData.forEach((f) => {
          initialPermissions[f.feature_id] = {
            departmentHead: false,
            hrHead: false,
            admin: false,
            departmentUser: false,
          };
        });

        // 3. Fetch assigned features for each role
        for (const [roleKey, roleId] of Object.entries(roleIdMap)) {
          const roleRes = await api.get(
            `/features/role/${roleId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const assigned: Feature[] = roleRes.data.data;

          assigned.forEach((f) => {
            if (initialPermissions[f.feature_id]) {
              initialPermissions[f.feature_id][roleKey as RoleKey] = true;
            }
          });
        }

        setPermissions(initialPermissions);
        setOriginalPermissions(JSON.parse(JSON.stringify(initialPermissions)));
      } catch (err) {
        console.error("Error fetching features/roles:", err);
      }
    };

    fetchData();
  }, []);

  // Filter features when searching
  useEffect(() => {
    const filtered = features.filter((f) =>
      f.feature_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFeatures(filtered);
    setCurrentPage(1);
  }, [searchTerm, features]);

  // Pagination
  const totalPages = Math.ceil(filteredFeatures.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentFeatures = filteredFeatures.slice(startIndex, endIndex);

  // Check if permissions have changed
  const checkForChanges = (newPermissions: Permissions) => {
    const changed =
      JSON.stringify(newPermissions) !== JSON.stringify(originalPermissions);
    setHasChanges(changed);
  };

  // Handle permission toggle
  const handlePermissionChange = (featureId: string, role: RoleKey) => {
    setPermissions((prev) => {
      const newPermissions: Permissions = {
        ...prev,
        [featureId]: {
          ...prev[featureId],
          [role]: !prev[featureId]?.[role],
        },
      };

      checkForChanges(newPermissions);
      return newPermissions;
    });
  };

  // Handle save button click - show confirmation modal
  const handleSaveClick = () => {
    setShowConfirmModal(true);
  };

  // Handle actual save after confirmation
  const handleConfirmSave = async () => {
    try {
      const token = localStorage.getItem("authToken");

      // Get the current logged-in user ID
      let performedByUserId = null;

      try {
        // Try different common ways to get logged user ID
        performedByUserId =
          localStorage.getItem("userId") ||
          localStorage.getItem("currentUserId") ||
          localStorage.getItem("user_id");

        // If not found directly, try from user object
        if (!performedByUserId) {
          const userStr =
            localStorage.getItem("user") || localStorage.getItem("currentUser");
          if (userStr) {
            const user = JSON.parse(userStr);
            performedByUserId = user.id || user.user_id || user.userId;
          }
        }

        // If still not found, try from auth token (JWT)
        if (!performedByUserId && token) {
          try {
            const tokenPayload = JSON.parse(atob(token.split(".")[1]));
            performedByUserId =
              tokenPayload.userId ||
              tokenPayload.user_id ||
              tokenPayload.id ||
              tokenPayload.sub;
          } catch (jwtError) {
            console.log("Could not parse JWT token:", jwtError);
          }
        }

        console.log("Found performedByUserId:", performedByUserId);
      } catch (error) {
        console.error("Error getting user ID:", error);
      }

      console.log("performedByUserId:", performedByUserId);

      // One request per role - including roles with no features (empty array)
      const requests = Object.entries(roleIdMap).map(
        async ([roleKey, roleId]) => {
          const featureIds = Object.keys(permissions)
            .filter((fid) => permissions[fid]?.[roleKey as RoleKey])
            .map((fid) => fid);

          const payload = {
            roleId,
            featureIds: featureIds.length > 0 ? featureIds : [], // Send empty array instead of null
            ...(performedByUserId && { performedByUserId }), // Only include if it exists
          };

          console.log("Sending payload for role:", roleKey, payload);

          try {
            const response = await api.post(
              "/features/assign/role",
              payload,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log(`Success for role ${roleKey}:`, response.data);
            return response;
          } catch (error) {
            console.error(`Error for role ${roleKey}:`, error);
            throw error;
          }
        }
      );

      await Promise.all(requests);

      setOriginalPermissions(JSON.parse(JSON.stringify(permissions)));
      setHasChanges(false);
      setShowConfirmModal(false);

      // Show success notification
      setShowNotification(true);

      // Hide notification after 3 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);
    } catch (error) {
      console.error("Error saving changes:", error);
      setShowConfirmModal(false);

      // Show error notification
      alert("Error saving changes. Please try again.");
    }
  };

  // Handle cancel save
  const handleCancelSave = () => {
    setShowConfirmModal(false);
  };

  // Handle cancel changes
  const handleCancel = () => {
    setPermissions(JSON.parse(JSON.stringify(originalPermissions)));
    setHasChanges(false);
  };

  // Generate page numbers for pagination
  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const roles: { key: RoleKey; label: string }[] = [
    { key: "departmentHead", label: "Department Head" },
    { key: "hrHead", label: "HR Head" },
    { key: "admin", label: "Admin" },
    { key: "departmentUser", label: "Department User" },
  ];

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Success Notification */}
      {showNotification && (
        <>
          <div
            className="fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ease-out transform"
            style={{
              animation: "slideInOut 3s forwards",
            }}
          >
            <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white"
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
              <div className="flex-1">
                <p className="text-green-800 font-medium text-sm">
                  Permissions updated successfully!
                </p>
              </div>
            </div>
          </div>

          {/* Animation CSS */}
          <style>{`
      @keyframes slideInOut {
        0% {
          transform: translateY(-100%);
          opacity: 0;
        }
        10% {
          transform: translateY(0);
          opacity: 1;
        }
        90% {
          transform: translateY(0);
          opacity: 1;
        }
        100% {
          transform: translateY(-100%);
          opacity: 0;
        }
      }
    `}</style>
        </>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Assign Features
        </h1>
        <p className="text-gray-600">
          Manage feature access for each role dynamically fetched from the
          database.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by Feature name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
      </div>

      {/* Save/Cancel Buttons - Show only when there are changes */}
      {hasChanges && (
        <div className="mb-4 flex justify-end space-x-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveClick}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
          >
            Save
          </button>
        </div>
      )}

      {/* Permissions Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Feature List
                </th>
                {roles.map((role) => (
                  <th
                    key={role.key}
                    className="px-6 py-4 w-1/6 text-center text-sm font-medium text-gray-700"
                  >
                    {role.label}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>

        {/* Scrollable Table Body */}
        <div className="overflow-auto max-h-96">
          <table className="w-full">
            <tbody className="divide-y divide-gray-200">
              {currentFeatures.length > 0 ? (
                currentFeatures.map((feature) => (
                  <tr key={feature.feature_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900 w-1/3">
                      {feature.feature_name}
                    </td>
                    {roles.map((role) => (
                      <td
                        key={role.key}
                        className="px-6 py-4 text-center w-1/6"
                      >
                        <label className="inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={
                              permissions[feature.feature_id]?.[role.key] ||
                              false
                            }
                            onChange={() =>
                              handlePermissionChange(
                                feature.feature_id,
                                role.key
                              )
                            }
                            className="w-5 h-5 accent-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                          />
                        </label>
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <img
                        src={notFound}
                        alt="Background"
                        className="w-32 h-32 object-cover mb-4"
                      />
                      <h1 className="text-black font-bold text-xl">
                        No Results Found
                      </h1>
                      <p className="text-black">
                        We couldn't find what you searched for. Try searching
                        again.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="mr-2">←</span>
                Previous
              </button>

              <div className="flex items-center space-x-2">
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      typeof page === "number" && setCurrentPage(page)
                    }
                    disabled={page === "..."}
                    className={`px-3 py-2 text-sm rounded ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : page === "..."
                        ? "text-gray-400 cursor-default"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <span className="ml-2">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/20 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-96 mx-4">
            {/* Warning Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 text-2xl font-bold">!</span>
              </div>
            </div>

            {/* Modal Content */}
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Are you sure?
              </h3>
              <p className="text-gray-600 text-sm">
                Are you sure you want to assign these features to these roles?
                Access will be granted immediately upon confirmation.
              </p>
            </div>

            {/* Modal Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleCancelSave}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
              >
                No
              </button>
              <button
                onClick={handleConfirmSave}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignFeaturesContent;
