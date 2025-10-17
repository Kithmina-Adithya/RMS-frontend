import { Bell, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const HeaderNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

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
    "/candidates/upload-applications": "Upload Applications",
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
    // Handle vacancy details route (/vacancy/:id)
    if (
      pathSegments[0] === "vacancy" &&
      pathSegments[1] &&
      pathSegments.length === 2
    ) {
      return state?.job_profile_title || "Vacancy Details";
    }

    // Handle vacancy assign selectors route (/vacancy/:id/assign-selectors)
    if (
      pathSegments[0] === "vacancy" &&
      pathSegments[2] === "assign-selectors" &&
      pathSegments.length === 3
    ) {
      return "Assign CV Selectors";
    }

    // Handle job profile details route (/job-profile/:id)
    if (
      pathSegments[0] === "job-profile" &&
      pathSegments[1] &&
      pathSegments.length === 2
    ) {
      return state.title;
    }
    
    // Handle candidates details route (/candidates/candidatesDetails/:id)
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "candidatesDetails" &&
      pathSegments.length === 3
    ) {
      return state?.jobProfileTitle || "Candidates Details";
    }


 // Handle candidates details route (/candidates/candidatesDetails/:vacancyId/:id)
    if (
      pathSegments[0] === "candidates" &&
      pathSegments[1] === "candidatesDetails" &&
      pathSegments.length === 4
    ) {
      return state?.job_profile_title || "Candidates Details";
    }

    // Handle user edit route (/users/editusers/:id)
    if (
      pathSegments[0] === "users" &&
      pathSegments[1] === "editusers" &&
      pathSegments[2]
    ) {
      return "Edit User";
    }

    // Handle customize features route (/users/customizefeatures/:id)
    if (
      pathSegments[0] === "users" &&
      pathSegments[1] === "customizefeatures" &&
      pathSegments[2]
    ) {
      return "Customize Features";
    }

    return null;
  };

  // Function to get breadcrumb items
  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const breadcrumbs: Array<{
      title: string;
      path: string;
      isActive: boolean;
    }> = [];

    // Add root level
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

    // Handle different path lengths
    if (pathSegments.length > 1) {
      const fullPath = `/${pathSegments[0]}/${pathSegments[1]}`;

      // Check if it's a mapped static route first
      if (routeTitles[fullPath]) {
        breadcrumbs.push({
          title: routeTitles[fullPath],
          path: fullPath,
          isActive: pathSegments.length === 2,
        });
      }
      // Check if it's a dynamic route
      else {
        const dynamicTitle = getDynamicRouteTitle(pathSegments);
        if (dynamicTitle) {
          breadcrumbs.push({
            title: dynamicTitle,
            path: location.pathname,
            isActive: true,
          });
        }
        // Fallback to state title if available
        else if (state?.title) {
          breadcrumbs.push({
            title: state.title,
            path: location.pathname,
            isActive: true,
          });
        }
      }
    }

    // Add third level if exists (for routes like /users/editusers/:id)
    if (pathSegments.length > 2) {
      const dynamicTitle = getDynamicRouteTitle(pathSegments);
      if (dynamicTitle && breadcrumbs.length === 1) {
        // If we haven't added the second level yet, add it
        breadcrumbs.push({
          title: dynamicTitle,
          path: location.pathname,
          isActive: true,
        });
      } else if (state?.title && breadcrumbs.length === 1) {
        breadcrumbs.push({
          title: state.title,
          path: location.pathname,
          isActive: true,
        });
      }
    }

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky">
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
        <div className="flex items-center">
          <button
            className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="View notifications"
          >
            <Bell className="h-5 w-5" />
            {/* Notification badge */}
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center ring-2 ring-white">
              2
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default HeaderNav;
