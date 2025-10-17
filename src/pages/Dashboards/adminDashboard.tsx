import React, { useState, useEffect } from "react";
import { Users, Building2, Layers, UserPlus, Activity, Shield, TrendingUp, TrendingDown, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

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
  });
  const [loginData, setLoginData] = useState<LoginAttempts[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const [
        statsRes,
        activitiesRes,
        topUsersRes,
        healthRes,
        loginRes,
        allUsersRes
      ] = await Promise.all([
        fetch("/api/dashboard/stats", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch("/api/dashboard/recent-activities", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch("/api/dashboard/top-users", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch("/api/dashboard/system-health", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        fetch("/api/dashboard/login-attempts", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
        // ✅ Fetch all users for currentUsers
        fetch("/api/users", {
          headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
        }),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats((prev) => ({ ...prev, ...statsData.data || statsData }));
      }
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        setRecentActivities(activitiesData.data || activitiesData || []);
      }
      if (topUsersRes.ok) {
        const topUsersData = await topUsersRes.json();
        setTopUsers(topUsersData.data || topUsersData || []);
      }
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setSystemHealth(healthData.data || healthData);
      }
      if (loginRes.ok) {
        const loginResData = await loginRes.json();
        setLoginData(loginResData.data || loginResData || []);
      }

      // ✅ Update currentUsers using all users count
      if (allUsersRes.ok) {
        const usersData = await allUsersRes.json();
        const users = usersData.data || usersData;
        setStats((prev) => ({ ...prev, currentUsers: users.length }));
      }

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const roleDistribution = [
    { name: "Department Users", value: stats.departmentUsers, color: "#3B82F6" },
    { name: "Department Heads", value: stats.departmentHeads, color: "#8B5CF6" },
    { name: "HR Heads", value: stats.hrHeads, color: "#10B981" },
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

  const getSystemHealthColor = () => {
    switch (systemHealth.status) {
      case "healthy": return "text-green-600";
      case "warning": return "text-yellow-600";
      case "critical": return "text-red-600";
      default: return "text-gray-600";
    }
  };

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
          <StatCard icon={Users} title="Current Users" value={stats.currentUsers} trend={12} color="bg-blue-600" />
          <StatCard icon={Building2} title="Departments" value={stats.departments} color="bg-purple-600" />
          <StatCard icon={Layers} title="Features" value={stats.features} color="bg-green-600" />
          <StatCard icon={UserPlus} title="Recruited This Month" value={stats.recruited} trend={8} color="bg-orange-600" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Login Attempts (Last 7 Days)</h2>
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
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Activity className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{activity.userName}</p>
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
                {topUsers.map((user, idx) => (
                  <div key={user.userId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.userId}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-blue-600">{user.activityCount}</span>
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
            <h2 className="text-lg font-semibold text-gray-900 mb-4">System Health</h2>
            <div className="space-y-4">
              <div className={`flex items-center space-x-2 ${getSystemHealthColor()}`}>
                {getSystemHealthIcon()}
                <span className="font-semibold capitalize">{systemHealth.status}</span>
              </div>

              <div className="space-y-3 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Uptime</span>
                  <span className="text-sm font-semibold text-gray-900">{systemHealth.uptime}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: systemHealth.uptime }}></div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm text-gray-600">Response Time</span>
                  <span className="text-sm font-semibold text-gray-900">{systemHealth.responseTime}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Server Load</span>
                  <span className="text-sm font-semibold text-gray-900">{systemHealth.serverLoad}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
