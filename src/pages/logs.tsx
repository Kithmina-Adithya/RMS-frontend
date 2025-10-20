import React, { useState, useEffect } from "react";
import { Search, Calendar, X, FileQuestion } from "lucide-react";

// Activity log type
type ActivityLog = {
  id: string;
  dateTime: string;
  userName: string;
  userId: string;
  jobRole: string;
  action: string;
};

const ActivityLogPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [showDateFilter, setShowDateFilter] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState({
    startDate: "",
    endDate: "",
  });
  const [loading, setLoading] = useState<boolean>(true);

  const ITEMS_PER_PAGE = 20;

  // Fetch activity logs from backend
  useEffect(() => {
    const fetchActivityLogs = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        // Replace with your actual API endpoint
        const response = await fetch("/api/activity-logs", {
          method: "GET",
          headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch activity logs");
        }

        const data = await response.json();
        const logs: ActivityLog[] = data.data || data || [];
        setActivityLogs(logs);
        setFilteredLogs(logs);
      } catch (error) {
        console.error("Error fetching activity logs:", error);
        setActivityLogs([]);
        setFilteredLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchActivityLogs();
  }, []);

  // Filter logs based on search and date range
  useEffect(() => {
    let filtered = activityLogs;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.jobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.action.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date range filter
    if (dateRange.startDate && dateRange.endDate) {
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.dateTime.split(" ")[0]);
        const start = new Date(dateRange.startDate);
        const end = new Date(dateRange.endDate);
        return logDate >= start && logDate <= end;
      });
    }

    setFilteredLogs(filtered);
    setCurrentPage(1);
  }, [searchTerm, dateRange, activityLogs]);

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  // Handle date filter apply
  const handleApplyDateFilter = () => {
    setShowDateFilter(false);
  };

  // Handle date filter clear
  const handleClearDateFilter = () => {
    setDateRange({ startDate: "", endDate: "" });
    setShowDateFilter(false);
  };

  // Generate page numbers for pagination
  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // Format date and time
  const formatDateTime = (dateTime: string) => {
    const [date, time] = dateTime.split(" ");
    return { date, time };
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8 px-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Activity Log</h1>
        <p className="text-gray-600">
          Track all user activities and system changes in real-time
        </p>
      </div>

      <div className="px-6">
        {/* Search and Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, user ID, role, or action..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Date Filter Button */}
          <div className="relative">
            <button
              onClick={() => setShowDateFilter(!showDateFilter)}
              className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${
                dateRange.startDate && dateRange.endDate
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Filter by Date</span>
            </button>

            {/* Date Filter Dropdown */}
            {showDateFilter && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Select Date Range
                  </h3>
                  <button
                    onClick={() => setShowDateFilter(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) =>
                        setDateRange((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) =>
                        setDateRange((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleClearDateFilter}
                      className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleApplyDateFilter}
                      disabled={!dateRange.startDate || !dateRange.endDate}
                      className="flex-1 px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Filters Display */}
        {(dateRange.startDate && dateRange.endDate) && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-gray-600">Active Filters:</span>
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg">
              <span className="text-sm text-blue-700">
                {dateRange.startDate} to {dateRange.endDate}
              </span>
              <button
                onClick={handleClearDateFilter}
                className="text-blue-500 hover:text-blue-700"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Activity Log Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                    Date & Time
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                    User Name
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                    User ID
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                    Job Role
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                    Action
                  </th>
                </tr>
              </thead>
            </table>
          </div>

          {/* Scrollable Table Body */}
          <div className="overflow-auto max-h-96">
            <table className="w-full">
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600">Loading activity logs...</p>
                      </div>
                    </td>
                  </tr>
                ) : currentLogs.length > 0 ? (
                  currentLogs.map((log) => {
                    const { date, time } = formatDateTime(log.dateTime);
                    return (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="flex flex-col">
                            <span className="font-medium">{date}</span>
                            <span className="text-gray-500 text-xs">{time}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {log.userName}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {log.userId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {log.jobRole}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {log.action}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <FileQuestion className="w-16 h-16 text-gray-400" />
                        </div>
                        <h1 className="text-black font-bold text-xl">
                          No Activity Logs
                        </h1>
                        <p className="text-black">
                          {searchTerm || (dateRange.startDate && dateRange.endDate)
                            ? "No activity logs found matching your filters."
                            : "No activity logs available at this time."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {currentLogs.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="mr-2">←</span>
                  Previous
                </button>

                <div className="flex items-center space-x-2">
                  {getPageNumbers().map((page, index) => (
                    <button
                      key={index}
                      onClick={() =>
                        typeof page === "number" && setCurrentPage(page)
                      }
                      disabled={page === "..."}
                      className={`px-3 py-2 text-sm rounded ${
                        currentPage === page
                          ? "bg-blue-600 text-white"
                          : page === "..."
                          ? "text-gray-400 cursor-default"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <span className="ml-2">→</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogPage;