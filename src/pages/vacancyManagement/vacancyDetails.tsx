import React, { useState } from "react";
import { Edit, Trash2, Home, Calendar, CheckCircle2 } from "lucide-react";
import { authService } from "../../services/auth";
import CloseVacancyModal from "./closeVacancy";

// Enhanced JobProfile type to include additional details
interface VacancyDetailsProps {
  vacancy: {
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
  } | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (id: number) => void;
  onCloseVacancy?: (id: number) => void;
  onRefresh?: () => void;
}

const VacancyDetails: React.FC<VacancyDetailsProps> = ({
  vacancy,
  isOpen,
  onClose,
  onEdit,
  onCloseVacancy,
  onRefresh,
}) => {
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !vacancy) return null;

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
  const defaultCVSelectors = ["Kithumina Adithya", "Ramesh Kalhara", "Ravindu Gajasingha"];
  const defaultInterviewProcesses = ["HR Interview", "Technical Interview"];

  const cvSelectors = vacancy.cv_selectors || defaultCVSelectors;
  const interviewProcesses = vacancy.interview_processes || defaultInterviewProcesses;

  const hasEditVacancies = allowedFeatureIds.includes("VM005");
  const hasCloseVacancies = allowedFeatureIds.includes("VM006");

  const handleEditClick = () => {
    if (onEdit) {
      onEdit(vacancy.id);
    }
  };

  const handleCloseClick = () => {
    setIsCloseModalOpen(true);
  };

  const handleConfirmClose = async () => {
    setIsLoading(true);
    try {
      // Call the parent's close vacancy function if provided
      if (onCloseVacancy) {
        await onCloseVacancy(vacancy.id);
      }
      
    
      
      
      // Refresh the list if callback provided
      if (onRefresh) {
        onRefresh();
      }
      
      // Close modals
      setIsCloseModalOpen(false);
      onClose();
      
    } catch (error) {
      console.error("Failed to close vacancy:", error);
      // You can add error handling here
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsCloseModalOpen(false);
  };

  return (
    <>
          <div className="fixed inset-0 bg-blue-100/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>

          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl text-gray-900">Vacancy Details</h2>
              <div className="flex items-center space-x-3">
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
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Main Info Card */}
            <div className="bg-green-100 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-xl font-bold text-gray-900">{vacancy.title}</h1>
                <div className="flex items-center space-x-4">
                  <span className="bg-white px-4 py-2 rounded-full text-sm font-medium">
                    {vacancy.vacancies || 0} vacancies
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyle(vacancy.status)}`}>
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
            <div className="bg-gray-50 rounded-xl p-4 mb-4">
              <div className="flex items-center mb-4">
                <Calendar className="w-6 h-6 mr-3 text-gray-600" />
                <h3 className="text-sm font-semibold text-gray-900">Timeline</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div>
                  <p className="text-sm font-medium text-green-600 mb-1">Start date</p>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(vacancy.start_date)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-600 mb-1">End date</p>
                  <p className="text-sm font-semibold text-gray-900">{formatDate(vacancy.end_date)}</p>
                </div>
              </div>
            </div>

            {/* CV Selectors Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">CV Selectors</h3>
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

      {/* Close Vacancy Modal */}
      <CloseVacancyModal
        isOpen={isCloseModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmClose}
        vacancyTitle={vacancy.title}
        loading={isLoading}
      />
    </>
  );
};

export default VacancyDetails;