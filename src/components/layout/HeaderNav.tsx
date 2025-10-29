import { Bell, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import NotificationModal from "../NotificationModal";

const HeaderNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  // Map of routes to display titles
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
    title?: string;
    job_profile_title?: string;
    vacancyId?: string;
  };

  // Save job profile title to localStorage when available
  useEffect(() => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    
    // For vacancy routes
    if (pathSegments[0] === "vacancy" && pathSegments.length >= 2) {
      const vacancyId = pathSegments[1];
      const jobProfileTitle = state?.job_profile_title || state?.title;
      
      if (jobProfileTitle) {
        localStorage.setItem(`vacancy_${vacancyId}_title`, jobProfileTitle);
      }
    }
    
    // For candidates routes
    if (pathSegments[0] === "candidates" && pathSegments[1] === "candidatesDetails" && pathSegments.length >= 3) {
      const vacancyId = pathSegments[2];
      const jobProfileTitle = state?.job_profile_title || state?.jobProfileTitle;
      
      if (jobProfileTitle) {
        localStorage.setItem(`candidates_${vacancyId}_title`, jobProfileTitle);
      }
    }
  }, [location.pathname, state]);

  // Function to get job profile title from localStorage
  const getStoredTitle = (key: string): string | null => {
    return localStorage.getItem(key);
  };

  // Function to handle navigation with state preservation
  const handleNavigate = (path: string, breadcrumbState?: any) => {
    if (breadcrumbState) {
      navigate(path, { state: breadcrumbState });
    } else {
      navigate(path);
    }
  };

  // Function to get dynamic route title
  const getDynamicRouteTitle = (pathSegments: string[]) => {
    // Add user
    if (pathSegments[0] === "users" && pathSegments.length === 2) {
      return state?.title || "Add User";
    }

    // Vacancy details (/vacancy/:id)
    if (pathSegments[0] === "vacancy" && pathSegments.length === 2) {
      const vacancyId = pathSegments[1];
      return state?.job_profile_title || state?.title || getStoredTitle(`vacancy_${vacancyId}_title`) || "Vacancy Details";
    }

    // Job profile details
    if (pathSegments[0] === "job-profile" && pathSegments.length === 2) {
      return state?.title || "Add Job Profile";
    }

    // Candidates details (/candidates/candidatesDetails/:id)
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "candidatesDetails" &&
      pathSegments.length === 3
    ) {
      const vacancyId = pathSegments[2];
      return (
        state?.jobProfileTitle ||
        state?.job_profile_title ||
        getStoredTitle(`candidates_${vacancyId}_title`) ||
        "Candidates Details"
      );
    }

    // View Candidate (/candidates/candidatesDetails/:id/:applicationId)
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
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "upload-applications"
    ) {
      return "Upload Applications";
    }

    // Customize features
    if (pathSegments[0] === "users" && pathSegments[1] === "customizefeatures") {
      return "Customize Features";
    }

    return null;
  };

  // Fixed Breadcrumb Generator
  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const breadcrumbs: Array<{
      title: string;
      path: string;
      isActive: boolean;
      navigationState?: any;
    }> = [];

    // Root level (e.g., /candidates, /vacancy)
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

    // Handle vacancy routes
    if (pathSegments[0] === "vacancy" && pathSegments.length >= 2) {
      const vacancyId = pathSegments[1];
      const jobProfileTitle = 
        state?.job_profile_title || 
        state?.title || 
        getStoredTitle(`vacancy_${vacancyId}_title`);

      // Always show middle level for vacancy/:id or vacancy/:id/assign-selectors
      breadcrumbs.push({
        title: jobProfileTitle || "Vacancy Details",
        path: `/vacancy/${vacancyId}`,
        isActive: pathSegments.length === 2,
        navigationState: jobProfileTitle ? {
          job_profile_title: jobProfileTitle,
          title: jobProfileTitle,
        } : undefined,
      });

      // Last level - Assign CV Selectors
      if (pathSegments.length === 3 && pathSegments[2] === "assign-selectors") {
        breadcrumbs.push({
          title: "Assign CV Selectors",
          path: location.pathname,
          isActive: true,
        });
      }
    }

    // Handle candidates routes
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

      breadcrumbs.push({
        title: jobProfileTitle || "Candidates Details",
        path: `/candidates/candidatesDetails/${vacancyId}`,
        isActive: pathSegments.length === 3,
        navigationState: jobProfileTitle ? {
          job_profile_title: jobProfileTitle,
          jobProfileTitle: jobProfileTitle,
        } : undefined,
      });

      // Candidate name (4th segment)
      if (pathSegments.length === 4) {
        const dynamicTitle = getDynamicRouteTitle(pathSegments);
        if (dynamicTitle) {
          breadcrumbs.push({
            title: dynamicTitle,
            path: location.pathname,
            isActive: true,
          });
        }
      }
    } else if (
      pathSegments[0] !== "vacancy" &&
      pathSegments[0] !== "candidates" &&
      pathSegments.length > 1
    ) {
      // For other dynamic routes
      const dynamicTitle = getDynamicRouteTitle(pathSegments);
      if (dynamicTitle) {
        breadcrumbs.push({
          title: dynamicTitle,
          path: location.pathname,
          isActive: true,
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky z-40">
      <div className="h-full px-6 flex items-center justify-between max-w-full ml-3">
        {/* Left side - Navigation breadcrumbs */}
        <div className="flex items-center">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return (
              <div key={`${crumb.path}-${index}`} className="flex items-center">
                {isLast ? (
                  <span className="text-sm font-medium text-blue-600">
                    {crumb.title}
                  </span>
                ) : (
                  <span
                    className="text-sm font-medium text-gray-600 hover:text-blue-500 cursor-pointer transition-colors duration-200"
                    onClick={() =>
                      handleNavigate(crumb.path, crumb.navigationState)
                    }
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
            onClick={() =>
              setIsNotificationModalOpen(!isNotificationModalOpen)
            }
            className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="View notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center ring-2 ring-white">
              2
            </span>
          </button>
          <NotificationModal
            isVisible={isNotificationModalOpen}
            onClose={() => setIsNotificationModalOpen(false)}
          />
        </div>
      </div>
    </header>
  );
};

export default HeaderNav;