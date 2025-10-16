import React, { useState } from 'react';
import { X, Users, Mail } from 'lucide-react';

const RecruitModal = ({ isOpen, onClose, candidateName, candidateEmail }) => {
  const [joiningDate, setJoiningDate] = useState('');
  const [position, setPosition] = useState('');
  const [department, setDepartment] = useState('');
  const [salaryPackage, setSalaryPackage] = useState('');
  const [emailMessage, setEmailMessage] = useState(
    `Dear ${candidateName},

Congratulations! We are pleased to offer you the position at our company.

We were impressed with your qualifications and believe you would be a valuable addition to our team.

Please confirm your acceptance of this offer and let us know if you have any questions.

We look forward to welcoming you to the team!

Best regards,
HR Team`
  );
  const [previewEmail, setPreviewEmail] = useState(false);

  const handleSubmit = () => {
    console.log({
      candidateName,
      candidateEmail,
      joiningDate,
      position,
      department,
      salaryPackage,
      emailMessage
    });
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-white sticky top-0">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Recruit Candidate</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Candidate Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Candidate</label>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <Users className="w-5 h-5 text-gray-600" />
              <div>
                <div className="text-sm font-semibold text-gray-900">{candidateName}</div>
                <div className="text-sm text-gray-600">{candidateEmail}</div>
              </div>
            </div>
          </div>

          {/* Recruitment Details */}
          <div>
            <h3 className="text-base font-semibold text-gray-900 mb-4">Recruitment Details</h3>
            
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
              <p className="text-xs text-gray-500 mt-1">Minimum 1 week notice period required</p>
            </div>

            {/* Position and Department */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
                <input
                  type="text"
                  placeholder="e.g., Software Engineer"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                <input
                  type="text"
                  placeholder="e.g., Software Development"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Salary Package */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Salary Package <span className="text-gray-500">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g., $80,000 per annum"
                value={salaryPackage}
                onChange={(e) => setSalaryPackage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Email Message */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Email Message</label>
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
                <span className="text-sm font-medium text-blue-700">Email Preview</span>
              </div>
              <div className="text-sm">
                <div className="text-gray-700 font-medium mb-1">To: {candidateEmail}</div>
                <div className="text-gray-600 mb-3">Subject: Job Offer - Congratulations!</div>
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
            {previewEmail ? '✓ Email Preview' : 'Email Preview'}
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 sticky bottom-0">
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium flex items-center gap-2"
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