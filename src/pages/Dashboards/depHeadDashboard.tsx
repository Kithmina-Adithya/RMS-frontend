import React, { useState, useEffect } from "react";
import { Briefcase, FileText, Users, UserCheck, Calendar, TrendingUp, TrendingDown, Clock, Palette } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import api from "../../services/api";
import { authService } from "../../services/auth";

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

type Interview = {
  id: string;
  candidateName: string;
  position: string;
  date: string;
  time: string;
  interviewer: string;
  stage: string;
};

type StageData = {
  name: string;
  count: number;
  color: string;
};

type UpcomingVacancy = {
  id: string;
  title: string;
  department: string;
  openingDate: string;
  positions: number;
};

const UIUXDepartmentDashboard: React.FC = () => {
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
  const [upcomingVacancies, setUpcomingVacancies] = useState<UpcomingVacancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartmentDashboardData();
  }, []);

  const fetchDepartmentDashboardData = async () => {
    try {
      setLoading(true);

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
        setInterviews(dashboardData.interview_calendar.map((interview: any) => ({
          id: interview.id.toString(),
          candidateName: interview.candidate_name,
          position: interview.position,
          date: new Date(interview.date).toLocaleDateString(),
          time: interview.time,
          interviewer: interview.interviewer,
          stage: interview.stage,
        })));

        // Map recruitment stages
        setStages(dashboardData.recruitment_stages.map((stage: any) => ({
          name: stage.name,
          count: stage.count,
          color: stage.color || "#8884d8",
        })));

        // For upcoming vacancies, since not provided in API, keep empty or handle accordingly
        setUpcomingVacancies([]);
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
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend > 0 ? "text-green-600" : "text-red-600"}`}>
              {trend > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span>{Math.abs(trend)}% from last month</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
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
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center mr-3">
            <Palette className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user.department_name} Departmemt</h1>
            <p className="text-gray-600">Overview of recruitment and team management</p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-8">
        {/* Top 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard icon={Briefcase} title="Active Vacancies" value={stats.vacancies} trend={stats.trends?.vacancies} color="bg-purple-600" />
          <StatCard icon={FileText} title="Job Profiles" value={stats.jobProfiles} color="bg-pink-600" />
          <StatCard icon={Users} title="Total Candidates" value={stats.candidates} trend={stats.trends?.candidates} color="bg-indigo-600" />
          <StatCard icon={UserCheck} title="Department Users" value={stats.users} trend={stats.trends?.users} color="bg-violet-600" />
        </div>

        {/* Interview Calendar & Recruitment Stages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Interview Calendar */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Interview Calendar</h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
            {interviews.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {interviews.map((interview) => (
                  <div key={interview.id} className="border border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900">{interview.candidateName}</h3>
                        <p className="text-xs text-gray-500">{interview.position}</p>
                      </div>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {interview.stage}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-600 space-x-4">
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>{interview.date}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>{interview.time}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Interviewer: {interview.interviewer}</p>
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
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recruitment Stages</h2>
            {stages.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={stages}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? "Unknown"}: ${Math.round((percent || 0) * 100)}%`}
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
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: stage.color }}></div>
                      <span className="text-sm text-gray-600">{stage.name}: {stage.count}</span>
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

        {/* Upcoming Vacancies & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Vacancies */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Vacancies</h2>
            {upcomingVacancies.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {upcomingVacancies.map((vacancy) => (
                  <div key={vacancy.id} className="border border-gray-200 rounded-lg p-4 hover:border-purple-500 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900">{vacancy.title}</h3>
                        <p className="text-xs text-gray-500">{vacancy.department}</p>
                      </div>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Upcoming
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>Opens: {vacancy.openingDate}</span>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {vacancy.positions} {vacancy.positions > 1 ? 'positions' : 'position'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No upcoming vacancies</p>
              </div>
            )}
          </div>

          {/* Quick Stats Summary */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Department Overview</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Open Positions</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.quickStats.positions_opened}</p>
                </div>
                <Briefcase className="w-8 h-8 text-purple-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Total Applicants</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.quickStats.total_applicants}</p>
                </div>
                <Users className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="flex items-center justify-between p-4 bg-pink-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Active Job Profiles</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.quickStats.active_job_profiles}</p>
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

export default UIUXDepartmentDashboard;