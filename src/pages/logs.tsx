import React, { useState, useEffect } from "react";
import { Search, Calendar, X, FileQuestion, RefreshCw } from "lucide-react";
import api from "../services/api";

type ActivityLog = {
  loggedId: number;
  userId: number;
  name: string;
  role_id: number;
  role_name: string;
  department_id: number;
  department_name: string;
  job_profile_id: number;
  job_profile_name: string;
  action: string;
  timestamp: string;
};

// 🔹 Universal Smart Action Beautifier
const prettifyAction = (raw: string): string => {
  if (!raw) return "";

  let formatted = raw
    .replace(/_/g, " ") // Replace underscores with spaces
    .replace(/\s*:\s*/g, ": ") // Normalize colons with space after
    .replace(/→/g, " → ") // Add spaces around arrows
    .replace(/null/gi, "none") // Replace 'null' with 'none'
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Add spaces in camelCase
    .trim();

  // Capitalize first letter of each sentence/word
  formatted = formatted.replace(/(^\w|\.\s*\w)/g, (match) => match.toUpperCase());

  // Clean up multiple spaces
  formatted = formatted.replace(/\s+/g, " ");

  return formatted;
};

// 🔹 Highlight numbers and IDs dynamically
const HighlightedAction: React.FC<{ action: string }> = ({ action }) => {
  const formatted = prettifyAction(action);

  // Highlight numbers that look like IDs (3+ digits) or patterns like "ID: 123"
  const highlighted = formatted.replace(/(\b\d{3,}\b|\bID\s*:\s*\d+\b)/g, `<span class="text-blue-700 font-semibold">$1</span>`);

  return (
    <span
      className="text-gray-700 whitespace-normal break-words max-w-xs leading-relaxed"
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  );
};

const ActivityLogPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [showDateFilter, setShowDateFilter] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [loading, setLoading] = useState<boolean>(true);

  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    const fetchActivityLogs = async () => {
      try {
        setLoading(true);
        const response = await api.get("/dashboard/activity-logs");
        const data = response.data;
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

  useEffect(() => {
    let filtered = activityLogs;

    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.userId.toString().includes(searchTerm.toLowerCase()) ||
          log.role_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.department_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.job_profile_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.action.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (dateRange.startDate && dateRange.endDate) {
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.timestamp);
        const start = new Date(dateRange.startDate);
        const end = new Date(dateRange.endDate);
        return logDate >= start && logDate <= end;
      });
    }

    setFilteredLogs(filtered);
    setCurrentPage(1);
  }, [searchTerm, dateRange, activityLogs]);

  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentLogs = filteredLogs.slice(startIndex, endIndex);

  const handleApplyDateFilter = () => setShowDateFilter(false);
  const handleClearDateFilter = () => {
    setDateRange({ startDate: "", endDate: "" });
    setShowDateFilter(false);
  };

  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const dateStr = date.toLocaleDateString();
    const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return { date: dateStr, time: timeStr };
  };

  return (
    <div className="flex-1 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen transition-all">
      {/* Header */}
      <div className="mb-8 px-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Activity Log</h1>
        <p className="text-gray-600 text-sm">
          View and monitor recent actions made by system users in real-time.
        </p>
      </div>

      <div className="px-6 space-y-4">
        {/* Sticky Filter Bar */}
        <div className="bg-white p-4 rounded-lg shadow-sm flex flex-col sm:flex-row gap-4 transition-all">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, ID, role, or action..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <button
              onClick={() => setShowDateFilter(!showDateFilter)}
              className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                dateRange.startDate && dateRange.endDate
                  ? "bg-blue-100 text-blue-700 border border-blue-300"
                  : "bg-white border border-gray-300 hover:bg-gray-50 text-gray-700"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Filter by Date</span>
              {dateRange.startDate && dateRange.endDate && (
                <X
                  className="w-4 h-4 cursor-pointer hover:text-red-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDateRange({ startDate: "", endDate: "" });
                  }}
                />
              )}
            </button>

            {showDateFilter && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 p-4 z-20 animate-fadeIn">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-semibold text-gray-900">Select Date Range</h3>
                  <button onClick={() => setShowDateFilter(false)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => setDateRange((prev) => ({ ...prev, startDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => setDateRange((prev) => ({ ...prev, endDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleClearDateFilter}
                      className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleApplyDateFilter}
                      disabled={!dateRange.startDate || !dateRange.endDate}
                      className="flex-1 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clear Filters */}
          {(searchTerm || (dateRange.startDate && dateRange.endDate)) && (
            <button
              onClick={() => {
                setSearchTerm("");
                setDateRange({ startDate: "", endDate: "" });
                setShowDateFilter(false);
              }}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Table Section */}
        <div className="overflow-auto rounded-xl shadow bg-white">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-700">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700">
                  User
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700">
                  User ID
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700">
                  Role
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-700 w-[30%]">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                      <p className="text-gray-600 text-sm">Loading activity logs...</p>
                    </div>
                  </td>
                </tr>
              ) : currentLogs.length > 0 ? (
                currentLogs.map((log) => {
                  const { date, time } = formatDateTime(log.timestamp);
                  return (
                    <tr
                      key={log.loggedId}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-2 text-gray-700">
                        <div className="font-bold">{date}</div>
                        <div>{time}</div>
                      </td>
                      <td className="px-6 py-2 text-gray-700">{log.name}</td>
                      <td className="px-6 py-2 text-gray-700">{log.userId}</td>
                      <td className="px-6 py-2 text-gray-700">{log.role_name}</td>
                      <td className="px-6 py-2 text-left text-gray-800 font-medium">
                        <HighlightedAction action={log.action} />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <FileQuestion className="w-12 h-12 text-gray-400" />
                      </div>
                      <h2 className="text-lg font-semibold text-gray-800">No Activity Logs</h2>
                      <p className="text-sm text-gray-600 mt-1">
                        {searchTerm || (dateRange.startDate && dateRange.endDate)
                          ? "No logs match your filters."
                          : "No activity logs available."}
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
          <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center text-sm">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 transition"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-1">
              {getPageNumbers().map((page, i) => (
                <button
                  key={i}
                  onClick={() => typeof page === "number" && setCurrentPage(page)}
                  disabled={page === "..."}
                  className={`px-3 py-1.5 rounded-md ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : page === "..."
                      ? "text-gray-400 cursor-default"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 transition"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogPage;
