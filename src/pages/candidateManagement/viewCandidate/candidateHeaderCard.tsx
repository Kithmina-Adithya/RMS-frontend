import React from "react";
import { Mail, Phone, Briefcase, Calendar, CheckCircle } from "lucide-react";
import { authService } from "../../../services/auth";

interface PipelineStep {
  name: string;
  status: string;
  person: string | null;
  assignedTo?: string | null;
}

interface SelectorDetails {
  selector_id: number;
  selector_name: string;
  selector_email: string;
}

interface ApprovalDetails {
  HR_approval_status?: string;
  DPT_head_approval_status?: string;
  comments?: string | null;
}

interface CandidateHeaderCardProps {
  candidateName: string;
  candidateEmail: string;
  candidatePhoneNumber: string;
  jobProfileTitle: string;
  mainStatus: string;
  nextPendingStep: PipelineStep | null;
  selectorDetails: SelectorDetails[];
  currentUserId?: number;
  currentUserRoleId?: number;
  HR_Approval_details?: ApprovalDetails | null;
  DPT_head_Approval_details?: ApprovalDetails | null;
  actionLoading: boolean;
  onApproveClick: () => void;
  onRejectClick: () => void;
  onScheduleClick: () => void;
  onRecruitClick: () => void;
  onDropClick: () => void;
  onApprovalModalOpen: () => void;
  showStatusInfo?: boolean;
}

const CandidateHeaderCard: React.FC<CandidateHeaderCardProps> = ({
  candidateName,
  candidateEmail,
  candidatePhoneNumber,
  jobProfileTitle,
  mainStatus,
  nextPendingStep,
  selectorDetails,
  currentUserId,
  HR_Approval_details,
  DPT_head_Approval_details,
  actionLoading,
  onApproveClick,
  onRejectClick,
  onScheduleClick,
  onRecruitClick,
  onDropClick,
  onApprovalModalOpen,
  showStatusInfo = true,
}) => {
  // Debug logging
  console.log("=== DEBUG INFO ===");
  console.log("HR_Approval_details:", HR_Approval_details);
  console.log("DPT_head_Approval_details:", DPT_head_Approval_details);
  console.log(
    "HR_Approval_details?.HR_approval_status:",
    HR_Approval_details?.HR_approval_status
  );
  console.log("==================");

  const currentUser = authService.getCurrentUser();
  const currentUserRoleId = currentUser?.role_id;
  console.log("currentUserRoleId:", currentUserRoleId);

  const isHR = currentUser?.role_id === 2;
  // Check if current user is the assigned selector
  const isAssignedSelector =
    selectorDetails &&
    selectorDetails.length > 0 &&
    currentUserId === selectorDetails[0].selector_id;

  // Check if HR approval details exist for HR user
  const hasHRAlreadyActed =
    HR_Approval_details?.HR_approval_status === "Approved" ||
    HR_Approval_details?.HR_approval_status === "Not_approved";

  console.log("hasHRAlreadyActed:", hasHRAlreadyActed);

  // Check if Department Head approval details exist for Department Head user
  const hasDeptHeadAlreadyActed =
    DPT_head_Approval_details?.DPT_head_approval_status === "Approved" ||
    DPT_head_Approval_details?.DPT_head_approval_status === "Not_approved";

  console.log(
    "hasDeptHeadAlreadyActed:",
    DPT_head_Approval_details?.DPT_head_approval_status
  );

  // Determine which buttons to show based on the current step
  const renderActionButtons = () => {
    // Shortlisted step - Show Shortlist/Reject buttons
    if (
      nextPendingStep?.name === "Shortlisted" &&
      mainStatus === "Pending" &&
      isAssignedSelector
    ) {
      return (
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={onApproveClick}
            disabled={actionLoading}
            className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {actionLoading ? "Processing..." : "Shortlist"}
          </button>
          <button
            onClick={onRejectClick}
            disabled={actionLoading}
            className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {actionLoading ? "Processing..." : "Reject"}
          </button>
        </div>
      );
    }

    // Interview Processing or Interview Done - Show Schedule button
    if (
      (nextPendingStep?.name === "Interview Processing" && isHR) ||
      (nextPendingStep?.name === "Interview Done" && isHR)
    ) {
      return (
        <button
          onClick={onScheduleClick}
          className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <Calendar className="w-4 h-4 inline-block mr-2 mb-1" />
          Schedule
        </button>
      );
    }

    // Recruited step - Show Recruit button
    if (nextPendingStep?.name === "Recruited" && isHR) {
      return (
        <button
          onClick={onRecruitClick}
          className="px-3 sm:px-4 py-2 bg-blue-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
        >
          <CheckCircle className="w-4 h-4 inline-block mr-2 mb-1" />
          Recruit
        </button>
      );
    }

    // Interview_done status - Show Approve/Reject buttons
    if (mainStatus === "Interview_done") {
      // For HR users (role_id = 2)
      if (currentUserRoleId === 2) {
        // Don't show buttons if HR has already acted
        if (hasHRAlreadyActed) {
          return null;
        }

        return (
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={onApprovalModalOpen}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Approve
            </button>
            <button
              onClick={onApprovalModalOpen}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              Reject
            </button>
          </div>
        );
      }

      // For Department Head users (role_id = 3)
      if (currentUserRoleId === 3) {
        // Don't show buttons if Department Head has already acted
        if (hasDeptHeadAlreadyActed) {
          return null;
        }

        return (
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={onApprovalModalOpen}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Approve
            </button>
            <button
              onClick={onApprovalModalOpen}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              Reject
            </button>
          </div>
        );
      }
    }

    return null;
  };

  const dropCandidate = () => {
    // Interview Done with Drop Candidate button
    if (
      (mainStatus === "Interview_processing" && isHR) ||
      (mainStatus === "Selected" && isHR) ||
      (mainStatus === "Approved" && isHR)
    ) {
      return (
        <button
          onClick={onDropClick}
          className="px-3 sm:px-4 py-2 border border-red-200 bg-red-100 text-red-600 text-xs sm:text-sm font-medium rounded-lg hover:bg-red-200 transition-colors whitespace-nowrap"
        >
          Drop Candidate
        </button>
      );
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg p-4 sm:p-6 shadow-sm mb-6">
      <div className="flex items-center justify-between flex-wrap gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-6 flex-wrap w-full sm:w-auto">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 w-full sm:w-auto">
            {candidateName}
          </h2>
          <div className="hidden sm:flex items-center gap-2 text-gray-700">
            <Mail size={16} />
            <span className="text-sm">{candidateEmail}</span>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-gray-700">
            <Phone size={16} />
            <span className="text-sm">{candidatePhoneNumber}</span>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-gray-700">
            <Briefcase size={16} />
            <span className="text-sm">{jobProfileTitle}</span>
          </div>
        </div>

        {/* Action Buttons */}
        {renderActionButtons()}
        {dropCandidate()}
      </div>

      {/* Status Info */}
      {showStatusInfo && (
        <div className="flex items-center gap-8 flex-wrap pt-4 border-none border-gray-200">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-700">Status:</span>
            <span className="px-3 sm:px-4 py-2 rounded-full bg-blue-100 text-blue-800 font-medium text-xs sm:text-sm">
              {mainStatus}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateHeaderCard;
