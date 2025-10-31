import { Bell, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import NotificationModal from "../NotificationModal";
import { notificationService } from "../../services/api";
import { authService } from "../../services/auth";

const HeaderNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [previousUnreadCount, setPreviousUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();

    const handleNotificationUpdate = () => {
      fetchUnreadCount();
    };

    window.addEventListener('notificationUpdated', handleNotificationUpdate);

    // Fetch count every 30 seconds
    const intervalId = setInterval(() => {
      fetchUnreadCount();
    }, 30000); // 30000ms = 30 seconds

    return () => {
      window.removeEventListener('notificationUpdated', handleNotificationUpdate);
      clearInterval(intervalId); // Clean up interval on unmount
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
           
          }
        }
      }
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  // Route title mapping
  const routeTitles: { [key: string]: string } = {
    "/dashboard": "Dashboard",
    "/users": "Users",
    "/departments": "Departments",
    "/job-profile": "Job Profiles",
    "/vacancy": "Vacancies",
    "/candidates": "Candidate Management",
    "/system": "System Management",
    "/notifications": "Notifications",
    "/settings": "Profile Management",
  };

  const state = location.state as {
    candidate_name?: string;
    jobProfileTitle?: string;
    job_profile_title?: string;
    title?: string;
    vacancyId?: string;
  };

  // Save titles to localStorage
  useEffect(() => {
    const pathSegments = location.pathname.split("/").filter(Boolean);

    // Vacancy
    if (pathSegments[0] === "vacancy" && pathSegments.length >= 2) {
      const vacancyId = pathSegments[1];
      const jobProfileTitle = state?.job_profile_title || state?.title;
      if (jobProfileTitle)
        localStorage.setItem(`vacancy_${vacancyId}_title`, jobProfileTitle);
    }

    // Candidates
    if (pathSegments[0] === "candidates" && pathSegments[1] === "candidatesDetails" && pathSegments.length >= 3) {
      const vacancyId = pathSegments[2];
      const jobProfileTitle = state?.job_profile_title || state?.jobProfileTitle;
      if (jobProfileTitle)
        localStorage.setItem(`candidates_${vacancyId}_title`, jobProfileTitle);
    }

    // Candidate name
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "candidatesDetails" &&
      pathSegments.length >= 4
    ) {
      const candidateId = pathSegments[3];
      const candidateName = state?.candidate_name;
      if (candidateName)
        localStorage.setItem(`candidate_${candidateId}_name`, candidateName);
    }
  }, [location.pathname, state]);


  // Retrieve from localStorage
  const getStoredTitle = (key: string) => localStorage.getItem(key);



  const handleNavigate = (path: string, breadcrumbState?: any) => {
    if (breadcrumbState) navigate(path, { state: breadcrumbState });
    else navigate(path);
  };

  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const breadcrumbs: Array<{
      title: string;
      path: string;
      isActive: boolean;
      navigationState?: any;
    }> = [];

    // Root section (like Candidates / Vacancies)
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

    // Vacancy breadcrumbs
    if (pathSegments[0] === "vacancy" && pathSegments.length >= 2) {
      const vacancyId = pathSegments[1];
      const jobProfileTitle =
        state?.job_profile_title ||
        state?.title ||
        getStoredTitle(`vacancy_${vacancyId}_title`);
      if (jobProfileTitle) {
        breadcrumbs.push({
          title: jobProfileTitle,
          path: `/vacancy/${vacancyId}`,
          isActive: pathSegments.length === 2,
          navigationState: { job_profile_title: jobProfileTitle },
        });
      }
      if (pathSegments.length === 3 && pathSegments[2] === "assign-selectors") {
        breadcrumbs.push({
          title: "Assign CV Selectors",
          path: location.pathname,
          isActive: true,
        });
      }
    }

    // Candidate breadcrumbs
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "candidatesDetails" &&
      pathSegments.length >= 3
    ) {
      const vacancyId = pathSegments[2];
      const jobProfileTitle =
        state?.job_profile_title ||
        state?.jobProfileTitle ||
        getStoredTitle(`candidates_${vacancyId}_title`);

      // Level 1 - Job profile

      breadcrumbs.push({
        title: jobProfileTitle || "Candidates Details",
        path: `/candidates/candidatesDetails/${vacancyId}`,
        isActive: pathSegments.length === 3,
        navigationState: { job_profile_title: jobProfileTitle },
      });


      // Level 2 - Candidate Name
      if (pathSegments.length >= 4) {
        const candidateId = pathSegments[3];
        const candidateName =
          state?.candidate_name || getStoredTitle(`candidate_${candidateId}_name`);
        if (candidateName) {
          breadcrumbs.push({
            title: candidateName,
            path: `/candidates/candidatesDetails/${vacancyId}/${candidateId}`,
            isActive: pathSegments.length === 4,
            navigationState: { candidate_name: candidateName },
          });
        }

        // Level 3 - Feedback or next subpage
        if (pathSegments.length === 5) {
          const lastSegment = pathSegments[4];
          const formattedLast =
            lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1);
          breadcrumbs.push({
            title: formattedLast,
            path: location.pathname,
            isActive: true,
          });
        }
      }
    }

       return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <>
    <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Breadcrumbs */}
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


    </>
  );
};

export default HeaderNav;
