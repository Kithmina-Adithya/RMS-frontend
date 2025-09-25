import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Edit, Trash2, Home, Calendar, CheckCircle2 } from "lucide-react";
import { authService } from "../../services/auth";
import api from "../../services/api";
import CloseVacancyModal from "./closeVacancy";

// Enhanced JobProfile type to include additional details
interface VacancyData {
  id: number;
  title: string;
  department: string;
  department_id: number;
  status: "Active" | "Deactive" | "Upcoming";
  vacancies?: number;
  users?: number;
  start_date?: string;
  end_date?: string;
  cv_selectors?: string[];
  interview_processes?: string[];
  description?: string;
  requirements?: string[];
  responsibilities?: string[];
}

const VacancyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vacancy, setVacancy] = useState<VacancyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isClosingVacancy, setIsClosingVacancy] = useState(false);

  // Fetch vacancy details
  useEffect(() => {
    const fetchVacancyDetails = async () => {
      if (!id) {
        setError("No vacancy ID provided");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await api.get(`/job-profiles/${id}`);

        // Transform API response to match our interface
        const jobData = response.data.data;
        const vacancyData: VacancyData = {
          id: jobData.job_profile_id,
          title: jobData.job_title,
          department: jobData.department_name,
          department_id: jobData.department_id,
          vacancies: jobData.vacancies_count || 0,
          users: jobData.users_count || 0,
          status: jobData.is_active ? "Active" : "Deactive",
          start_date: jobData.start_date,
          end_date: jobData.end_date,
          cv_selectors: jobData.cv_selectors,
          interview_processes: jobData.interview_processes,
          description: jobData.description,
          requirements: jobData.requirements,
          responsibilities: jobData.responsibilities,
        };

        setVacancy(vacancyData);
      } catch (error) {
        console.error("Failed to fetch vacancy details:", error);
        setError("Failed to load vacancy details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchVacancyDetails();
  }, [id]);

  // Helper function to format dates
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  // Get status styling
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800 border-green-200";
      case "Deactive":
        return "bg-red-100 text-red-800 border-red-200";
      case "Upcoming":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  // Default CV selectors and interview processes if not provided
  const defaultCVSelectors = [
    "Kithumina Adithya",
    "Ramesh Kalhara",
    "Ravindu Gajasingha",
  ];
  const defaultInterviewProcesses = ["HR Interview", "Technical Interview"];

  const cvSelectors = vacancy?.cv_selectors || defaultCVSelectors;
  const interviewProcesses =
    vacancy?.interview_processes || defaultInterviewProcesses;

  const hasEditVacancies = allowedFeatureIds.includes("VM005");
  const hasCloseVacancies = allowedFeatureIds.includes("VM006");

  const handleEditClick = () => {
    if (vacancy) {
      navigate(`/vacancy/edit/${vacancy.id}`);
    }
  };

  const handleCloseClick = () => {
    setIsCloseModalOpen(true);
  };

  const handleConfirmClose = async () => {
    if (!vacancy) return;

    setIsClosingVacancy(true);
    try {
      // Call your API to close the vacancy
      await api.put(`/vacancies/${vacancy.id}/close`);

      // Navigate back to vacancy management with success message
      navigate("/vacancy", {
        state: {
          message: "Vacancy successfully removed.",
          type: "success",
        },
      });
    } catch (error) {
      console.error("Failed to close vacancy:", error);
      // You can add error handling here
    } finally {
      setIsClosingVacancy(false);
      setIsCloseModalOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsCloseModalOpen(false);
  };

  const handleBackToVacancies = () => {
    navigate("/vacancy");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
              <div className="space-y-4">
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
                <div className="h-40 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vacancy) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="text-red-600 text-xl mb-4">
              {error || "Vacancy not found"}
            </div>
            <button
              onClick={handleBackToVacancies}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            >
              Back to Vacancies
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-2">
        <div className="max-w-5xl mx-auto">
          <div className="flex space-x-3">
            {hasEditVacancies && (
              <button
                onClick={handleEditClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
            )}
            {hasCloseVacancies && vacancy.status === "Active" && (
              <button
                onClick={handleCloseClick}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove Vacancy</span>
              </button>
            )}
          </div>
          {/* Main content - using the same styling as the original modal */}
          <div className="bg-white rounded-lg shadow-md w-full max-h-none overflow-visible">
            {/* Content */}
            <div className="p-6">
              {/* Main Info Card */}
              <div className="bg-green-100 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h1 className="text-xl font-bold text-gray-900">
                    {vacancy.title}
                  </h1>
                  <div className="flex items-center space-x-4">
                    <span className="bg-white px-4 py-2 rounded-full text-sm font-medium">
                      {vacancy.vacancies || 0} vacancies
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyle(
                        vacancy.status
                      )}`}
                    >
                      {vacancy.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center text-gray-700">
                  <Home className="w-5 h-5 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Department</p>
                    <p className="font-medium">{vacancy.department}</p>
                  </div>
                </div>
              </div>

              {/* Timeline Section */}
              <div className="bg-gray-50 rounded-xl p-3 mb-3">
                <div className="flex items-center mb-4">
                  <Calendar className="w-6 h-6 mr-3 text-gray-600" />
                  <h3 className="text-sm font-semibold text-gray-900">
                    Timeline
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm font-medium text-green-600 mb-1">
                      Start date
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatDate(vacancy.start_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-600 mb-1">
                      End date
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatDate(vacancy.end_date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* CV Selectors Section */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  CV Selectors
                </h3>
                <div className="space-y-1 border border-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm">
                  {cvSelectors.map((selector, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-800">{selector}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interview Process Section */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Add Interview Process (Optional)
                </h3>
                <div className="space-y-1 border border-gray-300 text-gray-700 px-6 py-2 rounded-lg text-sm">
                  {interviewProcesses.map((process, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-800">{process}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Close Vacancy Modal */}
      <CloseVacancyModal
        isOpen={isCloseModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmClose}
        vacancyTitle={vacancy.title}
        loading={isClosingVacancy}
      />
    </>
  );
};

export default VacancyDetailsPage;
