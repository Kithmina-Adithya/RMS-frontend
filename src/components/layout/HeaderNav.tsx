import { Bell } from "lucide-react";
import { useLocation } from "react-router-dom";

const HeaderNav = () => {
  const location = useLocation();

  // Function to get page title from path
  const getPageTitle = (_pathname: string) => {

    // Map of routes to display titles
    const routeTitles: { [key: string]: string } = {
      "/dashboard": "Dashboard",
      "/users": "User Management",
      "/departments": "Department Management",
      "/job-profile": "Job Profile Management",
      "/candidates": "Candidate Management",
      "/maintenance": "System Maintenance",
      "/system/assignfeatures": "Assign Features",
      "/system/logs": "Activity Logs",
      "/system/reports": "Reports & Analytics",
      "/settings": "Settings",
    };

    const getPageTitle = (path: string) => routeTitles[path] || "Dashboard";

    return getPageTitle(location.pathname);
  };

  return (
    <header className="h-18 bg-white border-b border-gray-200">
      <div className="h-full px-8 flex items-center justify-between">
        <div className="flex items-center">
          <div className="px-6 py-2 rounded-lg border border-gray-200 shadow-sm">
            <h1 className="text-x2 font-medium text-blue-500">
              {getPageTitle(location.pathname)}
            </h1>
          </div>
        </div>

        <div className="flex items-center">
          <button className="relative w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-full">
            <Bell className="h-5 w-5 text-gray-600" />
            <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white"></span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default HeaderNav;
