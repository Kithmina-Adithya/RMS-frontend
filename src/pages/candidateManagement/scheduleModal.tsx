import React, { useState } from 'react';
import { X, Search, Calendar } from 'lucide-react';

const ScheduleModal = ({ isOpen, onClose, candidateName, candidateEmail }) => {
  const [interviewProcess, setInterviewProcess] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterviewers, setSelectedInterviewers] = useState([]);

  // Sample interviewers data
  const availableInterviewers = [
    { id: 1, name: 'Geemeth Damsat', email: 'geemeth@company.com' },
    { id: 2, name: 'Kalhara', email: 'kalhara@company.com' },
    { id: 3, name: 'John Doe', email: 'john@company.com' },
    { id: 4, name: 'Jane Smith', email: 'jane@company.com' }
  ];

  const filteredInterviewers = availableInterviewers.filter(
    interviewer =>
      (interviewer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interviewer.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
      !selectedInterviewers.find(selected => selected.id === interviewer.id)
  );

  const handleAddInterviewer = (interviewer) => {
    setSelectedInterviewers([...selectedInterviewers, interviewer]);
    setSearchTerm('');
  };

  const handleRemoveInterviewer = (id) => {
    setSelectedInterviewers(selectedInterviewers.filter(interviewer => interviewer.id !== id));
  };

  const handleSubmit = () => {
    // Handle form submission
    console.log({
      interviewProcess,
      date,
      startTime,
      endTime,
      selectedInterviewers
    });
    onClose();
  };

  const handleCancel = () => {
    // Reset form
    setInterviewProcess('');
    setDate('');
    setStartTime('');
    setEndTime('');
    setSelectedInterviewers([]);
    setSearchTerm('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop with blur */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Schedule Interview</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Interview Process Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interview Process <span className="text-red-500">*</span>
            </label>
            <select
              value={interviewProcess}
              onChange={(e) => setInterviewProcess(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Interview Process</option>
              <option value="technical">Technical Interview</option>
              <option value="hr">HR Interview</option>
              <option value="managerial">Managerial Interview</option>
              <option value="final">Final Interview</option>
            </select>
          </div>

          {/* Date and Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date and Time <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              {/* Date Picker */}
              <div className="relative flex-1">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Start Time */}
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Start Time</option>
                <option value="09:00">9:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="13:00">1:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="16:00">4:00 PM</option>
              </select>

              <span className="text-gray-500">to</span>

              {/* End Time */}
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">End Time</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="15:00">3:00 PM</option>
                <option value="16:00">4:00 PM</option>
                <option value="17:00">5:00 PM</option>
              </select>
            </div>
          </div>

          {/* CV Selectors (Interviewers) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selecting Interviewers <span className="text-red-500">*</span>
            </label>
            
            {/* Search Field */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by Name or Email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-blue-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Search Results Dropdown */}
            {searchTerm && filteredInterviewers.length > 0 && (
              <div className="mt-2 border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto bg-white">
                {filteredInterviewers.map((interviewer) => (
                  <button
                    key={interviewer.id}
                    onClick={() => handleAddInterviewer(interviewer)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                  >
                    <div className="text-sm font-medium text-gray-900">{interviewer.name}</div>
                    <div className="text-xs text-gray-600">{interviewer.email}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Interviewers */}
            {selectedInterviewers.length > 0 && (
              <div className="mt-3">
                <div className="text-sm text-gray-600 mb-2">Selected:</div>
                <div className="flex flex-wrap gap-2">
                  {selectedInterviewers.map((interviewer) => (
                    <div
                      key={interviewer.id}
                      className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                    >
                      <span>{interviewer.name}</span>
                      <button
                        onClick={() => handleRemoveInterviewer(interviewer.id)}
                        className="hover:text-blue-900"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Candidate Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-gray-700 mb-1">Candidate:</div>
            <div className="text-sm font-semibold text-gray-900">{candidateName}</div>
            <div className="text-sm text-gray-600">{candidateEmail}</div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleModal;