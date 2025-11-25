import React, { useState, useEffect } from "react";
import {
  Briefcase,
  FileText,
  Users,
  UserCheck,
  Calendar,
  TrendingUp,
  TrendingDown,
  Clock,
  ExternalLink,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { authService } from "../../services/auth";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

// Types
type DeptStats = {
  vacancies: number;
  jobProfiles: number;
  candidates: number;
  users: number;
  quickStats: {
    positions_opened: number;
    total_applicants: number;
    active_job_profiles: number;
  };
  trends?: {
    vacancies?: number;
    candidates?: number;
    users?: number;
  };
};

type Interviewer = {
  interviewer_id: number;
  interviewer_name: string;
};

type Interview = {
  id: string;
  position: string;
  date: string;
  timeSlot: string;
  interviewLink?: string;
  interviewers: Interviewer[];
};

type StageData = {
  name: string;
  count: number;
  color: string;
};

type ActiveVacancy = {
  vacancy_id: number;
  job_profile_title: string;
  department_name: string;
  vacancy_count: number;
};

const DepartmentDashboard: React.FC = () => {
  const [stats, setStats] = useState<DeptStats>({
    vacancies: 0,
    jobProfiles: 0,
    candidates: 0,
    users: 0,
    quickStats: {
      positions_opened: 0,
      total_applicants: 0,
      active_job_profiles: 0,
    },
  });
  const [user, setUser] = useState<any>(null);

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [stages, setStages] = useState<StageData[]>([]);
  const [activeVacancies, setActiveVacancies] = useState<ActiveVacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDepartmentDashboardData();
  }, []);

  const fetchDepartmentDashboardData = async () => {
    try {
      setLoading(true);

      // Replace with your actual API call
      const currentUser = authService.getCurrentUser();
      if (!currentUser?.id) {
        console.error("User not authenticated");
        return;
      }

      const userData = localStorage.getItem("user");
      if (userData) {
        setUser(JSON.parse(userData));
      }

      const response = await api.get(`/dashboard/HR/${currentUser.id}`);

      if (response.data.success) {
        const dashboardData = response.data.data;

        // Map dashboard stats
        setStats({
          vacancies: dashboardData.active_vacancies_count,
          jobProfiles: dashboardData.job_profiles_count,
          candidates: dashboardData.total_candidates_count,
          users: dashboardData.active_users_count,
          quickStats: dashboardData.quick_stats,
          trends: dashboardData.trends || {},
        });

        // Map interview calendar
        setInterviews(
          dashboardData.interview_calendar.map((interview: any) => ({
            id: interview.job_profile_id.toString(),
            position: interview.job_profile_title,
            date: new Date(interview.interview_date).toLocaleDateString(),
            timeSlot: interview.interview_time_slot,
            interviewLink: interview.interview_link,
            interviewers: interview.interviewers || [],
          }))
        );

        // Map recruitment stages - aggregate across all job profiles
        const stageAggregates: { [key: string]: number } = {};
        dashboardData.recruitment_stages.forEach((profile: any) => {
          Object.entries(profile.stages).forEach(([stageName, count]) => {
            const formattedStageName = stageName.replace(/_/g, " ");
            stageAggregates[formattedStageName] =
              (stageAggregates[formattedStageName] || 0) + (count as number);
          });
        });

        // Define colors for each stage
        const stageColors: { [key: string]: string } = {
          Pending: "#9333EA",
          Selected: "#10B981",
          "Interview processing": "#EC4899",
          "Interview done": "#F59E0B",
          Approved: "#06B6D4",
          Recruited: "#22C55E",
          "Selection rejected": "#EF4444",
          "Not approved": "#DC2626",
          Dropped: "#6B7280",
          Rejected: "#991B1B",
        };

        // Convert to array and filter out stages with 0 count
        const stagesData = Object.entries(stageAggregates)
          .filter(([_, count]) => count > 0)
          .map(([name, count]) => ({
            name,
            count,
            color: stageColors[name] || "#8B5CF6",
          }));

        setStages(stagesData);

        // Map active vacancies
        setActiveVacancies(dashboardData.active_vacancy_details || []);
      }
    } catch (error: any) {
      console.error("Error fetching department dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, trend, color }: any) => (
    <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value || 0}</h3>
          {trend !== undefined && trend !== 0 && (
            <div
              className={`flex items-center mt-2 text-sm ${
                trend > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {trend > 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              <span>{Math.abs(trend)}% from last month</span>
            </div>
          )}
        </div>
        <div
          className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8 px-6">
        <div className="flex items-center mb-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.department_name || "Department"} Department
            </h1>
            <p className="text-gray-600">
              Overview of recruitment and team management
            </p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-8">
        {/* Top 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard
            icon={Briefcase}
            title="Active Vacancies"
            value={stats.vacancies}
            trend={stats.trends?.vacancies}
            color="bg-purple-600"
          />
          <StatCard
            icon={FileText}
            title="Job Profiles"
            value={stats.jobProfiles}
            color="bg-pink-600"
          />
          <StatCard
            icon={Users}
            title="Total Candidates"
            value={stats.candidates}
            trend={stats.trends?.candidates}
            color="bg-indigo-600"
          />
          <StatCard
            icon={UserCheck}
            title="Department Users"
            value={stats.users}
            trend={stats.trends?.users}
            color="bg-violet-600"
          />
        </div>

        {/* Interview Calendar & Recruitment Stages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interview Calendar */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Interview Calendar
              </h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
            {interviews.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {interviews.map((interview) => (
                  <div
                    key={interview.id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900 mb-1">
                          {interview.position}
                        </h3>
                        <div className="flex items-center text-xs text-gray-600 space-x-4 mb-2">
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            <span>{interview.date}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            <span>{interview.timeSlot}</span>
                          </div>
                        </div>
                        {interview.interviewers.length > 0 && (
                          <div className="flex items-center text-xs text-gray-600 mb-2">
                            <Users className="w-3 h-3 mr-1" />
                            <span className="font-medium">Interviewers: </span>
                            <span className="ml-1">
                              {interview.interviewers
                                .map((i) => i.interviewer_name)
                                .join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Scheduled
                      </span>
                    </div>
                    {interview.interviewLink && (
                      <a
                        href={interview.interviewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-md transition-colors"
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Join Interview
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No interviews scheduled</p>
              </div>
            )}
          </div>

          {/* Recruitment Stages */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recruitment Stages
            </h2>
            {stages.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={stages}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({
                        name,
                        percent,
                      }: {
                        name?: string;
                        percent?: number;
                      }) =>
                        `${name ?? "Unknown"}: ${Math.round(
                          (percent || 0) * 100
                        )}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {stages.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {stages.map((stage, idx) => (
                    <div key={idx} className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: stage.color }}
                      ></div>
                      <span className="text-sm text-gray-600">
                        {stage.name}: {stage.count}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No stage data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Active Vacancies & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Vacancies */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Active Vacancies
            </h2>
            {activeVacancies.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activeVacancies.map((vacancy) => (
                  <div
                    key={vacancy.vacancy_id}
                    onClick={() =>
                      navigate(
                        `/candidates/candidatesDetails/${vacancy.vacancy_id}`
                      )
                    }
                    className="border border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900">
                          {vacancy.job_profile_title}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {vacancy.department_name}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {vacancy.vacancy_count}{" "}
                        {vacancy.vacancy_count > 1 ? "positions" : "position"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No active vacancies</p>
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Department Overview
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Open Positions</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.quickStats.positions_opened}
                  </p>
                </div>
                <Briefcase className="w-8 h-8 text-purple-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total Applicants</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.quickStats.total_applicants}
                  </p>
                </div>
                <Users className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-pink-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Active Job Profiles</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.quickStats.active_job_profiles}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-pink-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentDashboard;
