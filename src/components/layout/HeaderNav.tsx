import { Bell, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import NotificationModal from "../NotificationModal";
import Toast from "../Toast";
import { notificationService } from "../../services/api";
import { authService } from "../../services/auth";

const HeaderNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previousUnreadCount, setPreviousUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();

    const handleNotificationUpdate = () => {
      fetchUnreadCount();
    };

    window.addEventListener('notificationUpdated', handleNotificationUpdate);

    return () => {
      window.removeEventListener('notificationUpdated', handleNotificationUpdate);
    };
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      const response = await notificationService.getNotifications(user.id);
      if (response.success && response.data) {
        const unread = response.data.filter((notif: any) => !notif.isRead).length;
        setPreviousUnreadCount(unreadCount);
        setUnreadCount(unread);

        // Show toast if new notification arrived
        if (unread > previousUnreadCount) {
          const latestNotification = response.data
            .filter((notif: any) => !notif.isRead)
            .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
          if (latestNotification) {
            setToastMessage(latestNotification.message);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  //Map of routes to display titles
  const routeTitles: { [key: string]: string } = {
    "/dashboard": "Dashboard",
    "/users": "Users",
    "/users/addusers": "Add Users",
    "/users/editusers": "Edit User",
    "/users/customizefeatures": "Customize Features",
    "/departments": "Departments",
    "/job-profile": "Job Profiles",
    "/job-profile/addjob-profile": "Add Job Profile",
    "/vacancy": "Vacancies",
    "/vacancy/add": "Add Vacancy",
    "/candidates": "Candidate Management",
    "/maintenance": "System Maintenance",
    "/system/assignfeatures": "Assign Features",
    "/system/logs": "Activity Logs",
    "/system/reports": "Reports & Analytics",
    "/settings": "Settings",
  };

  const state = location.state as {
    candidate_name?: string;
    jobProfileTitle: string;
    title?: string;
    job_profile_title?: string;
  };

  // Function to handle navigation
  const handleNavigate = (path: string) => {
    navigate(path);
  };

  // Function to get dynamic route title
  const getDynamicRouteTitle = (pathSegments: string[]) => {
  // Vacancy details
  if (pathSegments[0] === "vacancy" && pathSegments.length === 2) {
    return state?.job_profile_title || "Vacancy Details";
  }

  // Assign selectors
  if (pathSegments[0] === "vacancy" && pathSegments[2] === "assign-selectors") {
    return "Assign CV Selectors";
  }

  // Job profile details
  if (pathSegments[0] === "job-profile" && pathSegments.length === 2) {
    return state?.title || "Job Profile Details";
  }

  // Candidates details (/candidates/candidatesDetails/:id)
  if (pathSegments[0] === "candidates" && pathSegments[1] === "candidatesDetails") {
    return state?.jobProfileTitle || state?.job_profile_title || "Candidates Details";
  }

  // View Candidate (/candidates/viewCandidate/:vacancyId/:applicationId)
  if (
    pathSegments[0] === "candidates" &&
    pathSegments[1] === "viewCandidate" &&
    pathSegments.length === 4
  ) {
    return state?.candidate_name || "Candidate Details";
  }
  
  // View Candidate (/candidates/viewCandidate/:vacancyId/:applicationId)
  if (
    pathSegments[0] === "candidates" &&
    pathSegments[1] === "candidatesDetails" &&
    pathSegments.length === 4
  ) {
    return state?.candidate_name || "Candidate Details";
  }

  // Edit users
  if (pathSegments[0] === "users" && pathSegments[1] === "editusers") {
    return "Edit User";
  }

  // Upload Applications
  if (pathSegments[0] === "candidates" && pathSegments[1] === "upload-applications") {
    return "Upload Applications";
  }

  // Customize features
  if (pathSegments[0] === "users" && pathSegments[1] === "customizefeatures") {
    return "Customize Features";
  }

  return null;
};


  // Function to get breadcrumb items
  const getBreadcrumbs = () => {
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const breadcrumbs: Array<{ title: string; path: string; isActive: boolean }> = [];

  // Root level (e.g., /candidates)
  if (pathSegments.length > 0) {
    const rootPath = `/${pathSegments[0]}`;
    if (routeTitles[rootPath]) {
      breadcrumbs.push({
        title: routeTitles[rootPath],
        path: rootPath,
        isActive: pathSegments.length === 1,
      });
    }
  }

  // Second level (e.g., job profile title under candidates)
  if (
    pathSegments[0] === "candidates" &&
    (pathSegments.includes("viewCandidate") || pathSegments.includes("candidatesDetails")) &&
    state?.job_profile_title
  ) {
    breadcrumbs.push({
      title: state.job_profile_title,
      path: "#",
      isActive: false,
    });
  }

  // Third level (e.g., candidate name)
  const dynamicTitle = getDynamicRouteTitle(pathSegments);
  if (dynamicTitle) {
    breadcrumbs.push({
      title: dynamicTitle,
      path: location.pathname,
      isActive: true,
    });
  }

  return breadcrumbs;
};


  const breadcrumbs = getBreadcrumbs();

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky z-40">
        <div className="h-full px-6 flex items-center justify-between max-w-full ml-3">
          {/* Left side - Navigation breadcrumbs */}
          <div className="flex items-center">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;

              return (
                <div key={`${crumb.path}-${index}`} className="flex items-center">
                  {isLast ? (
                    // Last crumb → not clickable
                    <span className="text-sm font-medium text-blue-600">
                      {crumb.title}
                    </span>
                  ) : (
                    // Other crumbs → clickable
                    <span
                      className="text-sm font-medium text-gray-600 hover:text-blue-500 cursor-pointer transition-colors duration-200"
                      onClick={() => handleNavigate(crumb.path)}
                    >
                      {crumb.title}
                    </span>
                  )}
                  {index < breadcrumbs.length - 1 && (
                    <ChevronRight className="mx-2 h-4 w-4 text-gray-400" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right side - Notification bell */}
          <div className="flex items-center relative">
            <button
              onClick={() => setIsNotificationModalOpen(!isNotificationModalOpen)}
              className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-label="View notifications"
            >
              <Bell className="h-5 w-5" />
              {/* Notification badge */}
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <NotificationModal
              isVisible={isNotificationModalOpen}
              onClose={() => setIsNotificationModalOpen(false)}
            />
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      <Toast
        message={toastMessage || ""}
        onClose={() => setToastMessage(null)}
        isVisible={!!toastMessage}
        onClick={() => {
          setToastMessage(null);
          navigate('/notifications');
        }}
      />
    </>
  );
};

export default HeaderNav;