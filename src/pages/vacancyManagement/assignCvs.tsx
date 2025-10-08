import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../../components/UnsavedChangesContext";

interface Selector {
  id: number;
  name: string;
  email: string;
}

interface Application {
  application_id: number;
  candidate_id: number;
  candidate_name: string;
  selector_id: number | null;
  selector_name: string | null;
}

interface AssignCVsProps {
  vacancyId?: number | null;
  onClose?: () => void;
  onSave?: () => void;
}

const AssignCVs: React.FC<AssignCVsProps> = ({
  vacancyId: propVacancyId,
  onClose: propOnClose,
  onSave: propOnSave,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    vacancy_id?: number;
    job_profile_id?: number;
    job_profile_title?: string;
  } | null;

  const isRouteComponent = !propVacancyId && !propOnClose && !propOnSave;
  const vacancyId = isRouteComponent ? (id ? parseInt(id, 10) : null) : propVacancyId;
  const jobProfileTitle = locationState?.job_profile_title;

  const [selectors, setSelectors] = useState<Selector[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [originalAssignments, setOriginalAssignments] = useState<Map<number, number | null>>(new Map());
  const [assignments, setAssignments] = useState<Map<number, number | null>>(new Map());
  const [hasChanges, setHasChanges] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [showConfirmSave, setShowConfirmSave] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const { setHasUnsavedChanges } = useUnsavedChangesContext();

  // Fetch selectors and applications
  useEffect(() => {
    const fetchData = async () => {
      if (!vacancyId) return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          setError("No authentication token found");
          return;
        }

        // Fetch selectors
        const selectorsRes = await api.get(`/vacancy/selectors/${vacancyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const selectorsData = Array.isArray(selectorsRes.data.data)
          ? selectorsRes.data.data
          : [];
        setSelectors(selectorsData);

        // Fetch applications
        const applicationsRes = await api.get(`/vacancy/applications/${vacancyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const applicationsData = Array.isArray(applicationsRes.data.data)
          ? applicationsRes.data.data
          : [];
        setApplications(applicationsData);

        // Initialize assignments map
        const assignmentsMap = new Map<number, number | null>();
        applicationsData.forEach((app: Application) => {
          assignmentsMap.set(app.application_id, app.selector_id);
        });
        setAssignments(assignmentsMap);
        setOriginalAssignments(new Map(assignmentsMap));
      } catch (err) {
        console.error("Error fetching data:", err);
        setError((err as { response?: { data?: { message?: string } } }).response?.data?.message || "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [vacancyId]);

  // Check for changes
  const checkForChanges = (newAssignments: Map<number, number | null>) => {
    let changed = false;
    for (const [appId, selectorId] of newAssignments.entries()) {
      if (originalAssignments.get(appId) !== selectorId) {
        changed = true;
        break;
      }
    }
    setHasChanges(changed);
    setHasUnsavedChanges(changed);
  };

  // Handle selector assignment
  const handleAssignment = (applicationId: number, selectorId: number | null) => {
    setAssignments((prev) => {
      const updated = new Map(prev);
      updated.set(applicationId, selectorId);
      checkForChanges(updated);
      return updated;
    });
  };

  // Filter applications by search term
  const filteredApplications = applications.filter((app) =>
    app.candidate_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Save assignments
  const handleSaveAssignments = async () => {
    if (!vacancyId) return;

    // Close modal and show success message immediately
    setShowConfirmSave(false);
    setSuccessMessage("CV assignments updated successfully!");
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        setSuccessMessage("");
        return;
      }

      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setError("No logged-in user found");
        setSuccessMessage("");
        return;
      }

      const loggedInUser = JSON.parse(storedUser);
      if (!loggedInUser?.id) {
        setError("Could not determine performedByUserId");
        setSuccessMessage("");
        return;
      }

      // Group assignments by selector
      const selectorAssignmentsMap = new Map<number, number[]>();
      for (const [appId, selectorId] of assignments.entries()) {
        if (selectorId !== null) {
          if (!selectorAssignmentsMap.has(selectorId)) {
            selectorAssignmentsMap.set(selectorId, []);
          }
          selectorAssignmentsMap.get(selectorId)!.push(appId);
        }
      }

      const payload = {
        vacancy_id: vacancyId,
        selector_assignments: Array.from(selectorAssignmentsMap.entries()).map(
          ([selector_id, application_ids]) => ({
            selector_id,
            application_ids,
          })
        ),
        performedByUserId: loggedInUser.id,
      };

      await api.post("/vacancy/assign", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setHasUnsavedChanges(false);
      setOriginalAssignments(new Map(assignments));
      setHasChanges(false);

    } catch (err) {
      console.error("Error saving assignments:", err);
      setSuccessMessage("");
      setError((err as { response?: { data?: { message?: string } } }).response?.data?.message || "Failed to save assignments");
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

  const handleCancel = () => {
    setAssignments(new Map(originalAssignments));
    setHasChanges(false);
    setHasUnsavedChanges(false);
  };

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
            <span className="text-gray-900 font-medium">{successMessage}</span>
          </div>
        </div>
      )}

{isRouteComponent && (
        <div className="mb-6 pb-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Assign CVs to Selectors
          </h1>
          <p className="text-gray-600">
            Assign applications to CV selectors for review.
          </p>
          {jobProfileTitle && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 shadow-sm">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Job Profile:</span> {jobProfileTitle}
              </p>
              <p className="text-sm text-gray-700 mt-1">
                <span className="font-semibold">Vacancy ID:</span> {vacancyId}
              </p>
            </div>
          )}
          <br />

          {hasChanges && (
            <div className="mb-4 flex justify-end space-x-3">
              <button
                onClick={handleCancel}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowConfirmSave(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 shadow-md"
              >
                Save
              </button>
            </div>
          )}
        </div>
      )}

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by candidate name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm 
                       focus:ring-2 focus:ring-blue-400 focus:border-blue-400 
                       outline-none ${
                         isRouteComponent ? "w-full max-w-md" : "w-[300px]"
                       }`}
          />
        </div>
      </div>

      {/* Assignments Table */}
      <div className={`mb-20 ${isRouteComponent ? "min-h-96" : "min-h-80"}`}>
        {loading ? (
          <div className="text-center text-gray-500 py-8">Loading...</div>
        ) : filteredApplications.length > 0 ? (
          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-lg">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-r border-gray-300">
                    Candidate Name
                  </th>
                  {selectors.map((selector, index) => (
                    <th
                      key={selector.id}
                      className={`px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider ${index < selectors.length - 1 ? 'border-r border-gray-300' : ''}`}
                    >
                      {selector.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApplications.map((application, rowIndex) => (
                  <tr key={application.application_id} className={`hover:bg-blue-50 transition-colors ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-300">
                      {application.candidate_name}
                    </td>
                    {selectors.map((selector, colIndex) => (
                      <td
                        key={selector.id}
                        className={`px-6 py-4 text-center ${colIndex < selectors.length - 1 ? 'border-r border-gray-300' : ''}`}
                      >
                        <div className="flex justify-center">
                          <input
                            type="checkbox"
                            checked={
                              assignments.get(application.application_id) === selector.id
                            }
                            onChange={(e) => {
                              if (e.target.checked) {
                                handleAssignment(application.application_id, selector.id);
                              } else {
                                handleAssignment(application.application_id, null);
                              }
                            }}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8 border border-gray-200 rounded-lg bg-gray-50 shadow-sm">
            No applications found for this vacancy.
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmSave && (
        <div className="fixed inset-0 flex items-center justify-center bg-blue-100/50 z-50">
          <div className="bg-white rounded-xl p-8 w-[400px] max-w-md mx-4 shadow-2xl border border-gray-200">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900">
                Confirm Assignment
              </h3>
              <p className="text-gray-600 mb-8 text-sm leading-relaxed">
                Are you sure you want to save these CV assignments? This will
                update the assignments for all selectors.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setShowConfirmSave(false)}
                  disabled={loading}
                  className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAssignments}
                  disabled={loading}
                  className="flex-1 px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (isRouteComponent) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg p-6 shadow-lg border border-gray-200">{content}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/20 z-50">
      <div className="bg-white rounded-lg p-6 w-[800px] mx-4 mb-10 max-h-[90vh] overflow-y-auto flex flex-col relative shadow-2xl border border-gray-200">
        {content}
      </div>
    </div>
  );
};

export default AssignCVs;
