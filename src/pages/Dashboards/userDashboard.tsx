import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  Clock,
  FileText,
  Users,
  Target,
  MessageSquare,
  ExternalLink,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { authService } from "../../services/auth";

type UserProfile = {
  name: string;
  role: string;
  department: string;
  avatar?: string;
};

type QuickStats = {
  pending_applications: number;
  scheduled_interviews: number;
  candidates_selected: number;
  interviews_completed: number;
};

type AssignedApplication = {
  application_id: number;
  candidate_name: string;
  job_profile_title: string;
  job_profile_id: number;
  vacancy_id: number;
  status: string;
};

type Interview = {
  interview_id: number;
  candidate_name: string;
  job_profile_title: string;
  interview_date: string;
  meeting_url?: string | null;
  interview_time_slot: string;
  status?: string;
};

type PendingFeedback = {
  interview_id: number;
  candidate_name: string;
  job_profile_title: string;
  interview_date: string;
  interview_time_slot: string;
  application_id: number;
  vacancy_id: number;
};

type QuickStat = {
  label: string;
  value: number;
  icon: any;
  color: string;
};

const DepartmentUserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "",
    role: "",
    department: "",
  });

  const [quickStats, setQuickStats] = useState<QuickStats>({
    pending_applications: 0,
    scheduled_interviews: 0,
    candidates_selected: 0,
    interviews_completed: 0,
  });

  const [assignedApplications, setAssignedApplications] = useState<
    AssignedApplication[]
  >([]);

  const [myInterviews, setMyInterviews] = useState<Interview[]>([]);
  const [pendingFeedback, setPendingFeedback] = useState<PendingFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    fetchUserDashboardData();
  }, []);

  // Add a state to track if profile picture has been fetched
  const [profileFetched, setProfileFetched] = useState(false);

  const fetchUserDashboardData = async () => {
    try {
      setLoading(true);

      const currentUser = authService.getCurrentUser();
      if (!currentUser?.id) {
        console.error("User not authenticated");
        return;
      }

      // Fetch user profile from API to get profile picture
      const userResponse = await api.get(`/users/${currentUser.id}`);
      let profilePictureUrl = undefined;
      if (userResponse.data?.success && userResponse.data.data) {
        profilePictureUrl = userResponse.data.data.profile_picture_url;
      }

      const userData = localStorage.getItem("user");
      if (userData) {
        const userObj = JSON.parse(userData);
        setUserProfile({
          name: userObj.name || userObj.user_name || "User",
          role: userObj.role_name || "Department User",
          department: userObj.department_name || "Department",
          avatar: profilePictureUrl,
        });
      }

      const response = await api.get(`/dashboard/dptUser/${currentUser.id}`);

      if (response.data.success) {
        const dashboardData = response.data.data;
        setQuickStats(dashboardData.quick_stats);
        setAssignedApplications(dashboardData.assigned_applications || []);
        setMyInterviews(dashboardData.my_interviews || []);
        setPendingFeedback(dashboardData.pending_feedback || []);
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

  const quickStatsDisplay: QuickStat[] = [
    {
      label: "Pending Applications",
      value: quickStats.pending_applications,
      icon: Clock,
      color: "bg-orange-500",
    },
    {
      label: "Scheduled Interviews",
      value: quickStats.scheduled_interviews,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      label: "Candidates Selected",
      value: quickStats.candidates_selected,
      icon: CheckCircle,
      color: "bg-green-500",
    },
    {
      label: "Interviews Completed",
      value: quickStats.interviews_completed,
      icon: Target,
      color: "bg-purple-500",
    },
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
        <div className="bg-gradient-to-r from-blue-400 to-green-300 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {getGreeting()}, {userProfile.name || "User"}!
              </h1>
              <p className="text-blue-100 text-lg">
                {userProfile.department || "Department"} Department
              </p>
              <p className="text-blue-200 mt-2">
                You have{" "}
                {assignedApplications.length +
                  myInterviews.length +
                  pendingFeedback.length}{" "}
                task
                {assignedApplications.length +
                  myInterviews.length +
                  pendingFeedback.length !==
                  1
                  ? "s"
                  : ""}{" "}
                waiting for you today
              </p>
            </div>
            <div className="hidden md:flex items-center justify-center w-24 h-24 bg-white bg-opacity-20 rounded-full overflow-hidden">
              {userProfile.avatar && !imageError ? (
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <User className="w-12 h-12 text-white" />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickStatsDisplay.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.label}
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                </div>
                <div
                  className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Assigned Applications & Interviews & Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Assigned Applications */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Assigned Applications
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                {assignedApplications.length} Assigned
              </span>
            </div>
            {assignedApplications.length > 0 ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {assignedApplications.map((app) => (
                  <div
                    key={app.application_id}
                    onClick={() =>
                      navigate(
                        `/candidates/candidatesDetails/${app.vacancy_id}`
                      )
                    }
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {app.candidate_name}
                        </h3>
                        <p className="text-xs text-gray-600">
                          Position: {app.job_profile_title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Status: {app.status}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p>No assigned applications</p>
              </div>
            )}
          </div>

          {/* My Interviews */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                My Interviews
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {myInterviews.length} Scheduled
              </span>
            </div>
            {myInterviews.length > 0 ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {myInterviews.map((interview) => (
                  <div
                    key={interview.interview_id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-green-500 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <Users className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {interview.candidate_name}
                        </h3>
                        <p className="text-xs text-gray-600">
                          Position: {interview.job_profile_title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Date:{" "}
                          {new Date(
                            interview.interview_date
                          ).toLocaleDateString()}{" "}
                          ({interview.interview_time_slot})
                        </p>
                        <p className="text-xs text-gray-500">
                          Status: {interview.status}
                        </p>
                      </div>
                    </div>
                    <div className="pl-12">
                      {interview.meeting_url && (
                        <a
                          href={interview.meeting_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-green-600 bg-green-100 hover:bg-green-200 rounded-md transition-colors"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Join Interview
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p>No interviews scheduled</p>
              </div>
            )}
          </div>

          {/* Pending Feedback */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Pending Feedback
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                {pendingFeedback.length} Pending
              </span>
            </div>
            {pendingFeedback.length > 0 ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {pendingFeedback.map((fb) => (
                  <div
                    key={fb.interview_id}
                    onClick={() =>
                      navigate(`/candidates/candidatesDetails/${fb.vacancy_id}`)
                    }
                    className="border border-gray-200 rounded-lg p-4 hover:border-yellow-500 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                        <MessageSquare className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {fb.candidate_name}
                        </h3>
                        <p className="text-xs text-gray-600">
                          Position: {fb.job_profile_title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Date:{" "}
                          {new Date(fb.interview_date).toLocaleDateString()} (
                          {fb.interview_time_slot})
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p>No pending feedback</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate("/candidates")}
              className="flex items-center justify-between p-4 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
            >
              <div className="flex items-center">
                <FileText className="w-5 h-5 text-blue-600 mr-3" />
                <span className="text-sm font-medium text-gray-700">
                  View All Applications
                </span>
              </div>
              <span className="text-gray-400">→</span>
            </button>
            <button
              onClick={() => navigate("/candidates")}
              className="flex items-center justify-between p-4 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
            >
              <div className="flex items-center">
                <Users className="w-5 h-5 text-green-600 mr-3" />
                <span className="text-sm font-medium text-gray-700">
                  My Interview Schedule
                </span>
              </div>
              <span className="text-gray-400">→</span>
            </button>
            <button
              onClick={() => navigate("/settings")}
              className="flex items-center justify-between p-4 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
            >
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-purple-600 mr-3" />
                <span className="text-sm font-medium text-gray-700">
                  My Profile
                </span>
              </div>
              <span className="text-gray-400">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentUserDashboard;
