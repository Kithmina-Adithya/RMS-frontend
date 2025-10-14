import React, { useState } from 'react';
import { Search, RotateCcw, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

// ✅ Define types for clarity
type InterviewStatus =
  | 'Scheduled'
  | 'Rescheduled'
  | 'Pending'
  | 'Not Attend'
  | 'Cancel'
  | 'Done';

type ActionType = 'join' | 'schedule' | 'feedback';

interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  processName: string;
  status: InterviewStatus;
  actionType: ActionType;
}

const InterviewsComponent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [interviewStatus, setInterviewStatus] = useState('Interview Status');
  const [interviewProcess, setInterviewProcess] = useState('Interview Process');
  const [currentPage, setCurrentPage] = useState(1);

  // ✅ Explicitly cast fields to our types
  const candidates: Candidate[] = Array(15)
    .fill(null)
    .map((_, i) => ({
      id: i + 1,
      name: 'Kithmina Adithya',
      email: 'admin@bond.com',
      phone: '071 777 7777',
      processName:
        i % 5 === 0 ? 'HR' : i % 3 === 0 ? 'Not Selected' : 'Technical',
      status: (
        i % 5 === 0
          ? 'Cancel'
          : i % 4 === 0
          ? 'Pending'
          : i % 3 === 0
          ? 'Not Attend'
          : i % 2 === 0
          ? 'Scheduled'
          : i % 7 === 0
          ? 'Done'
          : 'Rescheduled'
      ) as InterviewStatus,
      actionType: (
        i % 3 === 0 || i % 4 === 0
          ? 'schedule'
          : i % 7 === 0 || i % 2 === 0
          ? 'feedback'
          : 'join'
      ) as ActionType,
    }));

  const totalPages = 40;

  const handleReset = () => {
    setSearchTerm('');
    setInterviewStatus('Interview Status');
    setInterviewProcess('Interview Process');
    setCurrentPage(1);
  };

  // ✅ Typed helper
  const getStatusColor = (status: InterviewStatus): string => {
    const colors: Record<InterviewStatus, string> = {
      Scheduled: 'bg-green-100 text-green-700',
      Rescheduled: 'bg-green-100 text-green-700',
      Pending: 'bg-yellow-100 text-yellow-700',
      'Not Attend': 'bg-red-100 text-red-600',
      Cancel: 'bg-red-100 text-red-600',
      Done: 'bg-green-100 text-green-700',
    };
    return colors[status];
  };

  // ✅ Proper return type for React components
  const getActionButton = (actionType: ActionType): React.ReactNode => {
    const baseClass =
      'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium';

    switch (actionType) {
      case 'join':
        return <button className={baseClass}>Join</button>;
      case 'schedule':
        return <button className={baseClass}>Schedule</button>;
      case 'feedback':
        return <button className={baseClass}>Feedback</button>;
      default:
        return null;
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    if (currentPage <= 2) {
      pages.push(1, 2, 3, 4, 5);
    } else if (currentPage >= totalPages - 1) {
      pages.push(
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      );
    } else {
      pages.push(
        currentPage - 1,
        currentPage,
        currentPage + 1,
        currentPage + 2,
        currentPage + 3
      );
    }
    return pages.filter((p) => p > 0 && p <= totalPages).slice(0, 5);
  };
  return (
    <div className="bg-white rounded-lg shadow">
      {/* Search and Filter Bar */}
      <div className="p-4 flex flex-wrap gap-4 items-center border-b">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <select
          value={interviewStatus}
          onChange={(e) => setInterviewStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        >
          <option>Interview Status</option>
          <option>Scheduled</option>
          <option>Pending</option>
          <option>Not Attend</option>
          <option>Cancel</option>
          <option>Done</option>
          <option>Rescheduled</option>
        </select>

        <select
          value={interviewProcess}
          onChange={(e) => setInterviewProcess(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        >
          <option>Interview Process</option>
          <option>Technical</option>
          <option>HR</option>
          <option>Not Selected</option>
        </select>

        <button 
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-sm">Reset</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Candidate Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact Details
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Interview Process Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Interview Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {candidates.map((candidate, index) => (
              <tr 
                key={candidate.id}
                className={`${index === 10 ? 'bg-blue-50' : ''} hover:bg-gray-50 transition-colors`}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{candidate.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">{candidate.email}</div>
                  <div className="text-sm text-gray-600">{candidate.phone}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{candidate.processName}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(candidate.status)}`}>
                    {candidate.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getActionButton(candidate.actionType)}
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Eye className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-blue-600">View</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 flex items-center justify-between border-t bg-gray-50">
        <button
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex items-center gap-2">
          {getPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`min-w-[36px] h-9 px-3 text-sm rounded transition-colors ${
                currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              {page}
            </button>
          ))}
          {currentPage < totalPages - 4 && (
            <>
              <span className="px-2 text-sm text-gray-600">...</span>
              <button
                onClick={() => setCurrentPage(totalPages)}
                className="min-w-[36px] h-9 px-3 text-sm rounded text-gray-600 hover:bg-gray-100 border border-gray-300 transition-colors"
              >
                {totalPages}
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default InterviewsComponent;