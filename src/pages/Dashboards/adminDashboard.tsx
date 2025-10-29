import React, { useState, useEffect } from "react";
import { Users, Building2, Layers, UserPlus, Activity, TrendingUp, TrendingDown, CheckCircle, XCircle, AlertCircle, Cpu, HardDrive, Zap } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import api from "../../services/api";

// Types
type DashboardStats = {
  currentUsers: number;
  departments: number;
  features: number;
  recruited: number;
  departmentUsers: number;
  departmentHeads: number;
  hrHeads: number;
  admins: number;
};

type RecentActivity = {
  id: string;
  userName: string;
  action: string;
  time: string;
};

type TopUser = {
  name: string;
  userId: string;
  activityCount: number;
};

type SystemHealth = {
  status: "healthy" | "warning" | "critical";
  uptime: string;
  responseTime: string;
  serverLoad: string;
  cpuUsage: number;
  totalMemory: number;
  freeMemory: number;
};

type LoginAttempts = {
  date: string;
  success: number;
  failed: number;
};

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    currentUsers: 0,
    departments: 0,
    features: 0,
    recruited: 0,
    departmentUsers: 0,
    departmentHeads: 0,
    hrHeads: 0,
    admins: 0,
  });

  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    status: "healthy",
    uptime: "0%",
    responseTime: "0ms",
    serverLoad: "0%",
    cpuUsage: 0,
    totalMemory: 0,
    freeMemory: 0,
  });
  const [loginData, setLoginData] = useState<LoginAttempts[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await api.get("/dashboard");

      if (response.data.success) {
        const dashboardData = response.data.data;

        // Map dashboard stats
        const dashboardStats = dashboardData.dashboard_stats;
        setStats({
          currentUsers: dashboardStats.total_users,
          departments: dashboardStats.total_departments,
          features: dashboardStats.total_features,
          recruited: dashboardStats.recruited_candidates_this_month,
          departmentUsers: dashboardData.user_role_distribution.find((role: any) => role.role_name === "Department_User")?.user_count || 0,
          departmentHeads: dashboardData.user_role_distribution.find((role: any) => role.role_name === "Department_Head")?.user_count || 0,
          hrHeads: dashboardData.user_role_distribution.find((role: any) => role.role_name === "HR")?.user_count || 0,
          admins: dashboardData.user_role_distribution.find((role: any) => role.role_name === "Admin")?.user_count || 0,
        });

        // Map recent activities
        setRecentActivities(dashboardData.recent_activities.map((activity: any) => ({
          id: activity.logged_id.toString(),
          userName: activity.user_name,
          action: activity.action,
          time: new Date(activity.timestamp).toLocaleString(),
        })));

        // Map top users
        setTopUsers(dashboardData.top_active_users.map((user: any) => ({
          name: user.user_name,
          userId: user.user_id.toString(),
          activityCount: user.activity_count,
        })));

        // Map system health
        const systemHealthData = dashboardData.system_health;
        const memoryUsage = systemHealthData.server_load.memory_usage;
        const status = memoryUsage > 80 ? "critical" : memoryUsage > 60 ? "warning" : "healthy";

        setSystemHealth({
          status,
          uptime: `${Math.floor(systemHealthData.uptime / 60)}h ${systemHealthData.uptime % 60}m`,
          responseTime: "N/A", // Not provided in API
          serverLoad: `${memoryUsage}%`,
          cpuUsage: systemHealthData.server_load.cpu_usage,
          totalMemory: systemHealthData.server_load.total_memory,
          freeMemory: systemHealthData.server_load.free_memory,
        });

        // Map login attempts - filter to only today's data
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        const loginAttempts = dashboardData.login_attempts
          .map((attempt: any) => ({
            timestamp: new Date(attempt.timestamp),
            success: 1, // Assuming all are successful logins
            failed: 0
          }))
          .filter((attempt: { timestamp: Date }) => attempt.timestamp >= today && attempt.timestamp < tomorrow);

        // Count total success and failed for today
        const totalSuccess = loginAttempts.reduce((sum: number, attempt: { success: number; failed: number }) => sum + attempt.success, 0);
        const totalFailed = loginAttempts.reduce((sum: number, attempt: { success: number; failed: number }) => sum + attempt.failed, 0);

        const loginData = [{
          date: "Today",
          success: totalSuccess,
          failed: totalFailed,
        }];

        setLoginData(loginData);
      }
    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
      // Handle error appropriately
    } finally {
      setLoading(false);
    }
  };

  const roleDistribution = [
    { name: "Department Users", value: stats.departmentUsers, color: "#3B82F6" },
    { name: "Dept Heads", value: stats.departmentHeads, color: "#8B5CF6" },
    { name: "HR", value: stats.hrHeads, color: "#10B981" },
    { name: "Admins", value: stats.admins, color: "#F59E0B" },
  ];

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
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const getSystemHealthIcon = () => {
    switch (systemHealth.status) {
      case "healthy": return <CheckCircle className="w-5 h-5" />;
      case "warning": return <AlertCircle className="w-5 h-5" />;
      case "critical": return <XCircle className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8 px-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your system today.</p>
      </div>

      <div className="px-6 space-y-8">
        {/* Top 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard icon={Users} title="Current Users" value={stats.currentUsers} color="bg-blue-600" />
          <StatCard icon={Building2} title="Departments" value={stats.departments} color="bg-purple-600" />
          <StatCard icon={Layers} title="Features" value={stats.features} color="bg-green-600" />
          <StatCard icon={UserPlus} title="Recruited This Month" value={stats.recruited} color="bg-orange-600" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Login Attempts (Today)</h2>
            {loginData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={loginData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="success" fill="#10B981" name="Success" />
                  <Bar dataKey="failed" fill="#EF4444" name="Failed" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">No login data available</div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">User Role Distribution</h2>
            {roleDistribution.some(role => role.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={roleDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: { name?: string; percent?: number }) =>
                      `${name ?? "Unknown"}: ${Math.round((percent || 0) * 100)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roleDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">No role distribution data available</div>
            )}
            <div className="grid grid-cols-2 gap-4 mt-4">
              {roleDistribution.map((role, idx) => (
                <div key={idx} className="flex items-center">
                  <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: role.color }}></div>
                  <span className="text-sm text-gray-600">
                    {role.name}: {role.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity & Top Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            {recentActivities.length > 0 ? (
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {recentActivities.slice(0, 10).map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Activity className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{activity.userName}</p>
                      <p className="text-xs text-gray-500 truncate">{activity.action}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">No recent activities</div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Active Users</h2>
            {topUsers.length > 0 ? (
              <div className="space-y-4">
                {topUsers.slice(0, 5).map((user, idx) => (
                  <div key={user.userId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.userId}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Activities</p>
                      <span className="text-sm font-semibold text-blue-600">{user.activityCount}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">No user activity data</div>
            )}
          </div>
        </div>

        {/* System Health */}
        <div className="grid grid-cols-1">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">System Health</h2>
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                systemHealth.status === 'healthy' ? 'bg-green-100 text-green-800' :
                systemHealth.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {getSystemHealthIcon()}
                <span className="capitalize">{systemHealth.status}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Uptime */}
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-600">Uptime</h3>
                  <p className="text-lg font-bold text-gray-900">{systemHealth.uptime}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>

              {/* CPU Usage */}
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Cpu className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-600">CPU Usage</h3>
                  <p className="text-lg font-bold text-gray-900">{systemHealth.cpuUsage}%</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className={`h-2 rounded-full ${
                        systemHealth.cpuUsage > 80
                          ? "bg-red-600"
                          : systemHealth.cpuUsage > 60
                          ? "bg-yellow-600"
                          : "bg-green-600"
                      }`}
                      style={{ width: `${systemHealth.cpuUsage}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Memory Usage */}
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <HardDrive className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-600">Memory Usage</h3>
                  <p className="text-lg font-bold text-gray-900">{systemHealth.serverLoad}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className={`h-2 rounded-full ${
                        parseFloat(systemHealth.serverLoad) > 80
                          ? "bg-red-600"
                          : parseFloat(systemHealth.serverLoad) > 60
                          ? "bg-yellow-600"
                          : "bg-green-600"
                      }`}
                      style={{ width: systemHealth.serverLoad }}
                    ></div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    <div>Total: {(systemHealth.totalMemory / 1024).toFixed(1)} GB</div>
                    <div>Free: {(systemHealth.freeMemory / 1024).toFixed(1)} GB</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
