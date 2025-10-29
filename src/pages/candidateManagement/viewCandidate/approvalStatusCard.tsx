import React from "react";

interface ApprovalDetails {
  HR_approval_status?: string;
  comments?: string;
}

interface DPTHeadApprovalDetails {
  DPT_head_approval_status?: string;
  comments?: string;
}

interface ApprovalStatusCardProps {
  hrApprovalDetails?: ApprovalDetails;
  dptHeadApprovalDetails?: DPTHeadApprovalDetails;
}

const ApprovalStatusCard: React.FC<ApprovalStatusCardProps> = ({
  hrApprovalDetails,
  dptHeadApprovalDetails,
}) => {
  const getApprovalStatusColor = (status?: string): string => {
    if (status === "Approved") return "bg-green-100 text-green-800";
    if (status === "Rejected" || status === "Not_approved")
      return "bg-red-100 text-red-800";
    return "bg-yellow-100 text-yellow-800";
  };

  const getApprovalStatusText = (status?: string): string => {
    if (!status) return "Pending";
    // Format the status text (replace underscores with spaces, capitalize)
    return status.replace(/_/g, " ");
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
      <h2 className="text-lg sm:text-xl font-bold text-gray-800 p-4 border-b border-gray-200">
        Approval Status
      </h2>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Department Head Approval */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 h-full">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 text-base">
              Department Head Approval
            </h3>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getApprovalStatusColor(
                dptHeadApprovalDetails?.DPT_head_approval_status
              )}`}
            >
              {getApprovalStatusText(
                dptHeadApprovalDetails?.DPT_head_approval_status
              )}
            </span>
          </div>

          {dptHeadApprovalDetails?.comments && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600 font-medium mb-1">
                Comments:
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                {dptHeadApprovalDetails.comments}
              </p>
            </div>
          )}
        </div>

        {/* HR Approval */}
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 h-full">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 text-base">
              HR Approval
            </h3>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getApprovalStatusColor(
                hrApprovalDetails?.HR_approval_status
              )}`}
            >
              {getApprovalStatusText(hrApprovalDetails?.HR_approval_status)}
            </span>
          </div>

          {hrApprovalDetails?.comments && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600 font-medium mb-1">
                Comments:
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">
                {hrApprovalDetails.comments}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApprovalStatusCard;