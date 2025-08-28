import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  UserCircle,
  Settings,
  SlidersHorizontal,
  ChevronDown,
  CheckSquare,
  LogOut,
  Search,
  Activity,
  FileText,
  ChevronLeft,
} from "lucide-react";
import orelLogo from "../../assets/images/sidebar/rmsLogo.jpg";
import smallLogo from "../../assets/images/sidebar/rmsMiniLogo.jpeg";
import { authService } from "../../services/auth";
 
// Define role types
type UserRole = "admin" | "hr" | "department_head" | "department_user";
 
const roleIdMapping: Record<number, UserRole> = {
  1: "admin",
  2: "hr",
  3: "department_head",
  4: "department_user"
};
 
// Define menu configuration based on roles
const roleBasedMenuItems = {
  admin: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Users", path: "/users" },
    { icon: Building2, label: "Departments", path: "/departments" },
  ],
  hr: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Users", path: "/users" },
    { icon: Building2, label: "Departments", path: "/departments" },
    { icon: Briefcase, label: "Job Profile", path: "/job-profile" },
    { icon: UserCircle, label: "Candidates", path: "/candidates" },
  ],
  department_head: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Users", path: "/users" },
    { icon: Building2, label: "Departments", path: "/departments" },
    { icon: Briefcase, label: "Job Profile", path: "/job-profile" },
    { icon: UserCircle, label: "Candidates", path: "/candidates" },
  ],
  department_user: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Users, label: "Users", path: "/users" },
    { icon: Building2, label: "Departments", path: "/departments" },
    { icon: Briefcase, label: "Job Profile", path: "/job-profile" },
    { icon: UserCircle, label: "Candidates", path: "/candidates" },
  ],
};
 
const roleBasedSystemItems = {
  admin: [
    {
      icon: CheckSquare,
      label: "Assign Features",
      path: "/system/assignfeatures",
    },
    { icon: Activity, label: "Activity Logs", path: "/system/logs" },
    { icon: FileText, label: "Reports & Analytics", path: "/system/reports" },
  ],
  hr: [
    {
      icon: CheckSquare,
      label: "Assign Features",
      path: "/system/assignfeatures",
    },
    { icon: Activity, label: "Activity Logs", path: "/system/logs" },
    { icon: FileText, label: "Reports & Analytics", path: "/system/reports" },
  ],
  department_head: [
    {
      icon: CheckSquare,
      label: "Assign Features",
      path: "/system/assignfeatures",
    },
    { icon: Activity, label: "Activity Logs", path: "/system/logs" },
    { icon: FileText, label: "Reports & Analytics", path: "/system/reports" },
  ],
  department_user: [
    {
      icon: CheckSquare,
      label: "Assign Features",
      path: "/system/assignfeatures",
    },
    { icon: Activity, label: "Activity Logs", path: "/system/logs" },
    { icon: FileText, label: "Reports & Analytics", path: "/system/reports" },
  ],
};
 
const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSystemOpen, setIsSystemOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDeactivateMessage, setShowDeactivateMessage] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
 
  // Get user role from auth service
  const currentUser = authService.getCurrentUser();
  const roleId = currentUser?.role_id;
  const userRole: UserRole = roleId ? roleIdMapping[roleId] || "department_user" : "department_user";
 
  // Get menu items based on user role
  const menuItems = roleBasedMenuItems[userRole] || [];
  const systemMenuItems = roleBasedSystemItems[userRole] || [];
 
  // Filtered menu items based on search
  const filteredMenu = [...menuItems, ...systemMenuItems].filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );
 
  const handleLogout = () => {
    setShowProfileModal(false);
    setShowDeactivateMessage(true);
    setTimeout(() => {
      localStorage.removeItem("token");
      setShowDeactivateMessage(false);
      navigate("/");
    }, 2000);
  };
 
  const profileRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfileModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
 
  return (
    <>
      {/* Deactivation Message */}
      {showDeactivateMessage && (
        <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 shadow-lg flex flex-col items-center max-w-md w-full mx-4 border border-blue-100">
            <div className="w-20 h-20 mb-6">
              <svg viewBox="0 0 40 40" className="w-full h-full">
                <circle
                  cx="20"
                  cy="20"
                  r="18"
                  fill="none"
                  stroke="#0066FF"
                  strokeWidth="2"
                />
                <path
                  d="M12 20L17.5 25.5L28 15"
                  stroke="#0066FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              Deactivated !
            </h3>
            <p className="text-base text-gray-600">
              You have deactivated user successfully.
            </p>
          </div>
        </div>
      )}
 
      <div
        className={`${
          isCollapsed ? "w-20" : "w-64"
        } min-h-screen bg-white flex flex-col relative transition-all duration-300 shadow-md`}
      >
        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-4 top-6 bg-white rounded-full p-1.5 border border-gray-200 cursor-pointer z-10 shadow-md"
        >
          <ChevronLeft
            className={`h-4 w-4 text-gray-600 transform transition-transform duration-300 ${
              isCollapsed ? "rotate-180" : ""
            }`}
          />
        </button>
 
        {/* Logo */}
        <div className="p-4 flex items-center">
          {isCollapsed ? (
            <img src={smallLogo} alt="OREL RMS Small" className="w-10 h-10" />
          ) : (
            <img src={orelLogo} alt="OREL RMS Full" className="w-20 h-10" />
          )}
        </div>
 
        {/* Search Bar */}
        <div className={`px-4 py-3 ${isCollapsed ? "hidden" : ""}`}>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
 
        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3">
          {/* Main Menu Items */}
          <div className="py-2">
            {filteredMenu
              .filter((item) => menuItems.includes(item))
              .map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center ${
                    isCollapsed ? "px-3 justify-center" : "px-4"
                  } py-2.5 text-gray-700 hover:bg-gray-50 rounded-xl mt-1 ${
                    location.pathname === item.path
                      ? "bg-gray-50 text-blue-600"
                      : ""
                  }`}
                >
                  <item.icon className="h-5 w-5 min-w-[20px]" />
                  {!isCollapsed && (
                    <span className="text-sm ml-3">{item.label}</span>
                  )}
                </Link>
              ))}
          </div>
 
          {/* System Management Section */}
          {systemMenuItems.length > 0 && (
            <div className="py-2 mt-2">
              <button
                onClick={() => {
                  if (isCollapsed) {
                    setIsCollapsed(false); // Expand the sidebar
                  }
                  setIsSystemOpen(!isSystemOpen); // Toggle system dropdown
                }}
                className={`w-full flex items-center ${
                  isCollapsed ? "px-3 justify-center" : "px-4"
                } py-2.5 text-gray-700 hover:bg-gray-50 rounded-xl`}
              >
                <SlidersHorizontal className="h-5 w-5 min-w-[20px]" />
                {!isCollapsed && (
                  <>
                    <span className="text-sm ml-3">System Management</span>
                    <ChevronDown
                      className={`ml-auto h-4 w-4 transform transition-transform duration-200 ${
                        isSystemOpen ? "rotate-180" : ""
                      }`}
                    />
                  </>
                )}
              </button>
 
              {isSystemOpen && !isCollapsed && (
                <div className="mt-1 pl-4">
                  {filteredMenu
                    .filter((item) => systemMenuItems.includes(item))
                    .map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="flex items-center px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-xl"
                      >
                        <item.icon className="h-4 w-4 mr-3" />
                        {item.label}
                      </Link>
                    ))}
                </div>
              )}
            </div>
          )}
 
          {/* No results found */}
          {filteredMenu.length === 0 && (
            <div className="px-4 py-6 text-gray-500 text-sm text-center">
              No results found
            </div>
          )}
        </nav>
 
        {/* Profile Section */}
        <div className="mx-3 my-3 mt-auto relative" ref={profileRef}>
          <div className="border border-gray-200 rounded-lg">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className={`w-full p-1 flex items-center focus:outline-none  ${
                isCollapsed ? "justify-center" : ""
              }`}
            >
              <img
                src="/avatar.png"
                alt="Profile"
                className="h-10 w-10 rounded-full border-2 border-gray-200"
              />
              {!isCollapsed && (
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-700">
                    Kithmina Adithya
                  </p>
                  <p className="text-xs text-gray-500">kithmina@orel.com</p>
                </div>
              )}
            </button>
 
            {showProfileModal && (
              <>
                {!isCollapsed ? (
                  <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowProfileModal(false)}
                    >
                      <Settings className="h-4 w-4 mr-3" />
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Log Out
                    </button>
                  </div>
                ) : (
                  <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-lg border border-gray-100 p-2 flex flex-col space-y-2 z-50">
                    <Link
                      to="/settings"
                      className="flex items-center justify-center p-2 hover:bg-gray-50 rounded-lg"
                      onClick={() => setShowProfileModal(false)}
                    >
                      <Settings className="h-5 w-5 text-gray-700" />
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center p-2 hover:bg-red-50 rounded-lg"
                    >
                      <LogOut className="h-5 w-5 text-red-600" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
 
export default Sidebar;