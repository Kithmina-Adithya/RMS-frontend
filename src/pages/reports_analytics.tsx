import React, { useState } from "react";
import {
  Download,
  FileText,
  Users,
  Briefcase,
  FileCheck,
  TrendingUp,
  Calendar,
  Filter,
} from "lucide-react";

const ReportsAnalytics = () => {
  const [dateRange, setDateRange] = useState("all");
  const [reportType, setReportType] = useState("all");

  // Sample statistics data
  const stats = [
    { label: "Total Users", value: "245", icon: Users, color: "bg-blue-500" },
    {
      label: "Total Candidates",
      value: "1,234",
      icon: FileText,
      color: "bg-green-500",
    },
    {
      label: "Job Profiles",
      value: "38",
      icon: Briefcase,
      color: "bg-purple-500",
    },
    {
      label: "Active Vacancies",
      value: "52",
      icon: FileCheck,
      color: "bg-orange-500",
    },
    {
      label: "Applications",
      value: "3,567",
      icon: TrendingUp,
      color: "bg-pink-500",
    },
    {
      label: "Recruitments",
      value: "89",
      icon: Calendar,
      color: "bg-cyan-500",
    },
  ];

  // Report categories
  const reportCategories = [
    {
      title: "User Management Reports",
      description: "Export detailed reports about system users and their roles",
      reports: [
        {
          name: "All Users Report",
          description:
            "Complete list of all system users with roles and departments",
          icon: Users,
        },
        {
          name: "Department Heads Report",
          description: "List of all department heads and their departments",
          icon: Users,
        },
        {
          name: "HR Users Report",
          description: "All HR department users and their access levels",
          icon: Users,
        },
        {
          name: "User Activity Report",
          description: "User login activity and system usage statistics",
          icon: TrendingUp,
        },
      ],
    },
    {
      title: "Candidate Reports",
      description:
        "Comprehensive reports on candidates and their application status",
      reports: [
        {
          name: "All Candidates Report",
          description: "Complete candidate database with contact details",
          icon: FileText,
        },
        {
          name: "Pending Candidates",
          description: "Candidates awaiting initial review",
          icon: FileText,
        },
        {
          name: "Selected Candidates",
          description: "Candidates selected for interviews",
          icon: FileCheck,
        },
        {
          name: "Rejected Candidates",
          description: "Candidates rejected with reasons",
          icon: FileText,
        },
        {
          name: "Interview Status Report",
          description: "Current interview schedules and statuses",
          icon: Calendar,
        },
        {
          name: "Feedback Reports",
          description: "Interview feedback and evaluation scores",
          icon: TrendingUp,
        },
      ],
    },
    {
      title: "Job Profile & Vacancy Reports",
      description:
        "Reports about job profiles, vacancies, and recruitment summary",
      reports: [
        {
          name: "All Job Profiles",
          description: "Complete list of job profiles with descriptions",
          icon: Briefcase,
        },
        {
          name: "Active Vacancies Report",
          description: "All currently open job vacancies",
          icon: Briefcase,
        },
        {
          name: "Closed Vacancies Report",
          description: "Historical data of closed vacancies",
          icon: Briefcase,
        },
        {
          name: "Vacancy-wise Applications",
          description: "Application count for each vacancy",
          icon: TrendingUp,
        },
        {
          name: "Recruitment Summary Report",
          description: "Overall recruitment metrics and KPIs",
          icon: TrendingUp,
        },
      ],
    },
  ];

  const handleExport = (reportName) => {
    console.log(`Exporting: ${reportName}`);
    // Add export logic here
  };

  const handleExportAll = () => {
    console.log("Exporting all reports");
    // Add export all logic here
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Reports & Analytics
          </h1>
          <p className="text-sm text-gray-600">
            Generate and export comprehensive reports about your recruitment
            system
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow-sm p-4 border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {stat.value}
                </div>
                <div className="text-xs text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Filters and Export All */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  Filters:
                </span>
              </div>

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>

              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="all">All Reports</option>
                <option value="users">User Reports</option>
                <option value="candidates">Candidate Reports</option>
                <option value="jobs">Job & Vacancy Reports</option>
              </select>
            </div>

            <button
              onClick={handleExportAll}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Export All Reports
            </button>
          </div>
        </div>

        {/* Report Categories */}
        <div className="space-y-6">
          {reportCategories.map((category, catIndex) => (
            <div
              key={catIndex}
              className="bg-white rounded-lg shadow-sm border border-gray-200"
            >
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-1">
                  {category.title}
                </h2>
                <p className="text-sm text-gray-600">{category.description}</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {category.reports.map((report, repIndex) => {
                    const ReportIcon = report.icon;
                    return (
                      <div
                        key={repIndex}
                        className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start gap-3 flex-1">
                          <div className="p-2 bg-gray-100 rounded-lg">
                            <ReportIcon className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-semibold text-gray-900 mb-1">
                              {report.name}
                            </h3>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              {report.description}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleExport(report.name)}
                          className="ml-4 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Export to Excel"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                Export Information
              </h3>
              <p className="text-xs text-blue-700 leading-relaxed">
                All reports will be exported in Excel (.xlsx) format. Reports
                include data based on your selected date range and filters. The
                "Export All Reports" button will generate a zip file containing
                all available reports.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;
