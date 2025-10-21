import React, { useState, useEffect } from "react";
import { CheckCircle, Clock, FileText, Users, Calendar, AlertCircle, TrendingUp, Award, Target } from "lucide-react";

// Types
type UserProfile = {
  name: string;
  role: string;
  department: string;
  avatar?: string;
};

type Task = {
  id: string;
  title: string;
  type: "cv_review" | "interview" | "evaluation" | "other";
  priority: "high" | "medium" | "low";
  dueDate: string;
  candidateName?: string;
  position?: string;
  status: "pending" | "in_progress" | "completed";
};

type QuickStat = {
  label: string;
  value: number;
  icon: any;
  color: string;
};

const DepartmentUserDashboard: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "",
    role: "",
    department: ""
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedToday, setCompletedToday] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDashboardData();
  }, []);

  const fetchUserDashboardData = async () => {
    try {
      setLoading(true);
      
      const token = ""; // Should be passed via props or context
      const headers = {
        "Authorization": token ? `Bearer ${token}` : "",
        "Content-Type": "application/json"
      };

      const [profileRes, tasksRes, statsRes] = await Promise.all([
        fetch("/api/user-dashboard/profile", { headers }),
        fetch("/api/user-dashboard/tasks", { headers }),
        fetch("/api/user-dashboard/stats", { headers })
      ]);

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setUserProfile(profileData.data || profileData);
      }
      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        setTasks(tasksData.data || tasksData || []);
      }
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setCompletedToday(statsData.data?.completedToday || 0);
      }
    } catch (error) {
      console.error("Error fetching user dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case "cv_review": return FileText;
      case "interview": return Users;
      case "evaluation": return CheckCircle;
      default: return AlertCircle;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "in_progress": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const pendingTasks = tasks.filter(t => t.status !== "completed");
  const completedTasks = tasks.filter(t => t.status === "completed");

  const quickStats: QuickStat[] = [
    { label: "Pending Tasks", value: pendingTasks.length, icon: Clock, color: "bg-orange-500" },
    { label: "Completed Today", value: completedToday, icon: CheckCircle, color: "bg-green-500" },
    { label: "Total Assigned", value: tasks.length, icon: Target, color: "bg-blue-500" },
  ];

  if (loading) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {/* Welcome Header */}
      <div className="mb-8 px-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {getGreeting()}, {userProfile.name || "User"}! 👋
              </h1>
              <p className="text-blue-100 text-lg">
                {userProfile.role || "Department User"} • {userProfile.department || "Department"}
              </p>
              <p className="text-blue-200 mt-2">
                You have {pendingTasks.length} task{pendingTasks.length !== 1 ? 's' : ''} waiting for you today
              </p>
            </div>
            <div className="hidden md:flex items-center justify-center w-24 h-24 bg-white bg-opacity-20 rounded-full">
              <Award className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {quickStats.map((stat, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* My Tasks Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending Tasks - Takes 2 columns */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">My Tasks</h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                {pendingTasks.length} Pending
              </span>
            </div>

            {pendingTasks.length > 0 ? (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {pendingTasks.map((task) => {
                  const TaskIcon = getTaskIcon(task.type);
                  return (
                    <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-sm transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start flex-1">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                            <TaskIcon className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 mb-1">{task.title}</h3>
                            {task.candidateName && (
                              <p className="text-xs text-gray-600 mb-1">
                                Candidate: {task.candidateName}
                              </p>
                            )}
                            {task.position && (
                              <p className="text-xs text-gray-500">Position: {task.position}</p>
                            )}
                          </div>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)} ml-2 flex-shrink-0`}>
                          {task.priority.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-xs text-gray-500">
                          <Calendar className="w-3 h-3 mr-1" />
                          <span>Due: {task.dueDate}</span>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                          {task.status === "in_progress" ? "In Progress" : "Pending"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
                <p className="text-lg font-medium text-gray-700">All caught up!</p>
                <p className="text-sm text-gray-500 mt-1">You have no pending tasks at the moment</p>
              </div>
            )}
          </div>

          {/* Side Panel - Takes 1 column */}
          <div className="space-y-6">
            {/* Performance Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">Completed</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">{completedTasks.length}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                    <span className="text-sm text-gray-700">In Progress</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {tasks.filter(t => t.status === "in_progress").length}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-orange-600 mr-2" />
                    <span className="text-sm text-gray-700">Pending</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">
                    {tasks.filter(t => t.status === "pending").length}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">View All Tasks</span>
                  <span className="text-gray-400">→</span>
                </button>
                <button className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">My Schedule</span>
                  <span className="text-gray-400">→</span>
                </button>
                <button className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                  <span className="text-sm font-medium text-gray-700">My Profile</span>
                  <span className="text-gray-400">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recently Completed Tasks */}
        {completedTasks.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recently Completed</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedTasks.slice(0, 6).map((task) => {
                const TaskIcon = getTaskIcon(task.type);
                return (
                  <div key={task.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                    <div className="flex items-start mb-2">
                      <div className="w-8 h-8 bg-green-200 rounded-lg flex items-center justify-center mr-2 flex-shrink-0">
                        <TaskIcon className="w-4 h-4 text-green-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">{task.title}</h3>
                        {task.candidateName && (
                          <p className="text-xs text-gray-600 truncate">{task.candidateName}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center text-xs text-gray-500">
                      <CheckCircle className="w-3 h-3 mr-1 text-green-600" />
                      <span>Completed</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DepartmentUserDashboard;