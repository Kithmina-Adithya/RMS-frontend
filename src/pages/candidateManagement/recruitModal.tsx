import React, { useState, useEffect } from "react";
import { Users, Mail } from "lucide-react";
import api from "../../services/api";

interface RecruitModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  candidateEmail: string;
  applicationId: number;
  onRecruitSuccess?: () => void;
}

interface Department {
  department_id: number;
  department_name: string;
}

const RecruitModal: React.FC<RecruitModalProps> = ({
  isOpen,
  onClose,
  candidateName,
  candidateEmail,
  applicationId,
  onRecruitSuccess,
}) => {
  const [joiningDate, setJoiningDate] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [salaryPackage, setSalaryPackage] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState(`
Congratulations! We are pleased to offer you the position at our company.

We were impressed with your qualifications and believe you would be a valuable addition to our team.

Please confirm your acceptance of this offer and let us know if you have any questions.

We look forward to welcoming you to the team!`);
  const [previewEmail, setPreviewEmail] = useState(false);
  const [, setLoading] = useState(false);

  const [showNotification, setShowNotification] = useState(false);
  const [errorNotification, setErrorNotification] = useState<string | null>(
    null
  );

  // Fetch departments from API
  useEffect(() => {
    if (isOpen) {
      const fetchDepartments = async () => {
        try {
          const res = await api.get("/departments");
          if (res.data?.success) {
            setDepartments(res.data.data);
          }
        } catch (err) {
          console.error("Error fetching departments:", err);
          setErrorNotification("Failed to load departments");
          setTimeout(() => setErrorNotification(null), 3000);
        }
      };
      fetchDepartments();
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

      const payload = {
        application_id: applicationId,
        performedByUserId: currentUser?.id || 0,
        joinDate: joiningDate,
        candidate_position: position,
        department_name: department,
        salaryPackage: salaryPackage,
        email_body: emailMessage,
        email_subject: emailSubject,
      };

      const response = await api.put("/candidates/recruit", payload);
      if (response.data?.success) {
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          onClose();
          onRecruitSuccess && onRecruitSuccess();
        }, 3000);
      } else {
        setErrorNotification("Recruitment failed!");
        setTimeout(() => setErrorNotification(null), 3000);
      }
    } catch (error: any) {
      console.error("Error recruiting candidate:", error);

      // Try to extract backend message safely
      const backendError = error.response?.data?.error;
      ("Something went wrong while recruiting candidate.");

      setErrorNotification(backendError);
      setTimeout(() => setErrorNotification(null), 4000);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Success Notification */}
      {showNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-[1000] transition-transform duration-500 ease-out transform"
          style={{ animation: "slideInOut 3s forwards" }}
        >
          <div className="bg-green-100 border-l-4 border-green-500 px-6 py-4 shadow-lg flex items-center space-x-3 w-full rounded-none">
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
                Candidate recruited successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      {/*  Error Notification */}
      {errorNotification && (
        <div
          className="fixed top-0 left-0 right-0 z-[1000] transition-transform duration-500 ease-out transform"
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
              <p className="text-red-800 font-medium text-sm">
                {errorNotification}
              </p>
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

      {/* Backdrop */}
      <div className="absolute inset-0 bg-blue-100/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-white sticky top-0">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">
              Recruit Candidate
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          ></button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Candidate Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Candidate
            </label>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <Users className="w-5 h-5 text-gray-600" />
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  {candidateName}
                </div>
                <div className="text-sm text-gray-600">{candidateEmail}</div>
              </div>
            </div>
          </div>

          {/* Recruitment Details */}
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-4">
              Recruitment Details
            </h3>

            {/* Joining Date */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Joining Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Minimum 1 week notice period required
              </p>
            </div>

            {/* Position and Department */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Position
                </label>
                <input
                  type="text"
                  placeholder="e.g., Software Engineer"
                  value={position}
                  onChange={(e) => {
                    const newPosition = e.target.value;
                    setPosition(newPosition);
                    setEmailMessage(`
Congratulations! We are pleased to offer you the position of ${
                      newPosition || "Position"
                    } at our company.

We were impressed with your qualifications and believe you would be a valuable addition to our team.

Please confirm your acceptance of this offer and let us know if you have any questions.

We look forward to welcoming you to the team!`);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => {
                    const selectedDept = e.target.value;
                    setDepartment(selectedDept);
                    setEmailSubject(
                      `Recruited a Candidate For ${selectedDept} department - OREL IT`
                    );
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option
                      key={dept.department_id}
                      value={dept.department_name}
                    >
                      {dept.department_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Salary Package */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salary Package <span className="text-gray-500">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g., LKR.80,000 per annum"
                value={salaryPackage}
                onChange={(e) => setSalaryPackage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Email Subject */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter email subject"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Email Message */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email Message
            </label>
            <textarea
              value={emailMessage}
              onChange={(e) => setEmailMessage(e.target.value)}
              rows={10}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
            />
            <p className="text-xs text-gray-500 mt-2">
              This message will be sent to the candidate's email address
            </p>
          </div>

          {/* Email Preview */}
          {previewEmail && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  Email Preview
                </span>
              </div>
              <div className="text-sm">
                <div className="text-gray-700 font-medium mb-1">
                  To: {candidateEmail}
                </div>
                <div className="text-gray-600 mb-3">
                  Subject: {emailSubject || "Job Offer - Congratulations!"}
                </div>

                <div className="whitespace-pre-wrap text-gray-700 text-xs leading-relaxed">
                  {emailMessage}
                </div>
              </div>
            </div>
          )}

          {/* Toggle Preview */}
          <button
            onClick={() => setPreviewEmail(!previewEmail)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
          >
            {previewEmail ? "✓ Email Preview" : "Email Preview"}
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 sticky bottom-0">
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Send Offer & Recruit
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecruitModal;
