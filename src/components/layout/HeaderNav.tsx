import { Bell, ChevronRight } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const HeaderNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Map of routes to display titles
  const routeTitles: { [key: string]: string } = {
    "/dashboard": "Dashboard",
    "/users": "Users",
    "/users/addusers": "Add Users",
    "/users/editusers": "Edit User",
    "/users/customizefeatures": "Customize Features",
    "/departments": "Department Management",
    "/job-profile": "Job Profile",
    "/candidates": "Candidate Management",
    "/maintenance": "System Maintenance",
    "/system/assignfeatures": "Assign Features",
    "/system/logs": "Activity Logs",
    "/system/reports": "Reports & Analytics",
    "/settings": "Settings",
  };


const state = location.state as { title?: string };

const getPageTitle = (): string => {
  if (location.pathname.startsWith("/job-profile/") && state?.title) {
    return state.title; 
  }
  return routeTitles[location.pathname] || "Dashboard";
};



  // Function to handle navigation
  const handleNavigate = (path: string) => {
    navigate(path);
  };

  // Function to get breadcrumb items
  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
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
          isActive: pathSegments.length === 1
        });
      }
    }
    
    // Add sub-level if exists
    if (pathSegments.length > 1) {
      const fullPath = `/${pathSegments[0]}/${pathSegments[1]}`;
      if (routeTitles[fullPath]) {
        breadcrumbs.push({
          title: routeTitles[fullPath],
          path: fullPath,
          isActive: true
        });
      }
    }

  // Sub-level (job-profile/:id)
  if (pathSegments.length > 1 && pathSegments[0] === "job-profile") {
    breadcrumbs.push({
      title: state?.title || "Details", 
      path: location.pathname,          
      isActive: true
    });
  }
    
    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky">
      <div className="h-full px-6 flex items-center justify-between max-w-full ml-3">
        {/* Left side - Navigation breadcrumbs */}
        <div className="flex items-center">
          {breadcrumbs.length > 0 ? (
            <div className="flex items-center bg-white border border-gray-200 rounded-lg px-6 py-2 shadow-sm">
              {breadcrumbs.map((crumb, index) => (
                <div key={`${crumb.path}-${index}`} className="flex items-center">
                  <span 
                    className={`text-sm font-medium cursor-pointer transition-colors duration-200 ${
                      crumb.isActive && index === breadcrumbs.length - 1
                        ? 'text-blue-600'
                        : 'text-gray-600 hover:text-blue-500'
                    }`}
                    onClick={() => handleNavigate(crumb.path)}
                  >
                    {crumb.title}
                  </span>
                  {index < breadcrumbs.length - 1 && (
                    <ChevronRight className="mx-2 h-4 w-4 text-gray-400" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center px-6 py-2 rounded-lg border border-gray-200 shadow-sm">
              <span className="text-sm font-medium text-blue-600">
                {getPageTitle()}
              </span>
            </div>
          )}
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