import React, { useState } from 'react';
import { Search, RotateCcw, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const RejectedComponent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Status');
  const [currentPage, setCurrentPage] = useState(1);

  // Sample data - replace with actual API data
  const candidates = Array(14).fill(null).map((_, i) => ({
    id: i + 1,
    name: 'Kithmina Adithya',
    email: 'adithya@gmail.com',
    phone: '071 777 7777',
    status: i % 4 === 0 ? 'Dropped' : i % 5 === 0 ? 'Not Approved' : 'Rejected'
  }));

  const totalPages = 40;

  const handleReset = () => {
    setSearchTerm('');
    setSelectedStatus('Status');
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pages = [];
    if (currentPage <= 2) {
      pages.push(1, 2, 3, 4, 5);
    } else if (currentPage >= totalPages - 1) {
      pages.push(totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(currentPage - 1, currentPage, currentPage + 1, currentPage + 2, currentPage + 3);
    }
    return pages.filter(p => p > 0 && p <= totalPages).slice(0, 5);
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
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
        >
          <option>Status</option>
          <option>Rejected</option>
          <option>Dropped</option>
          <option>Not Approved</option>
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
                Status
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
                  <div className="text-sm text-gray-900">{candidate.status}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span className="text-sm font-medium">View</span>
                  </button>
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

export default RejectedComponent;