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
import avatar from "../../assets/images/avatar.png";

// Map backend feature names → Sidebar items
const featureToMenuItem: Record<
  string,
  { icon: any; label: string; path: string }
> = {
  dashboard: { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  "user management": { icon: Users, label: "Users", path: "/users" },
  "department management": {
    icon: Building2,
    label: "Departments",
    path: "/departments",
  },
  "job profile management": {
    icon: Briefcase,
    label: "Job Profile",
    path: "/job-profile",
  },
  "candidate management": {
    icon: UserCircle,
    label: "Candidates",
    path: "/candidates",
  },
};

const systemMenuItems = [
  {
    icon: CheckSquare,
    label: "Assign Features",
    path: "/system/assignfeatures",
  },
  { icon: Activity, label: "Activity Logs", path: "/system/logs" },
  { icon: FileText, label: "Reports & Analytics", path: "/system/reports" },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSystemOpen, setIsSystemOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDeactivateMessage, setShowDeactivateMessage] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [allowedFeatures, setAllowedFeatures] = useState<string[]>([]);

  // Get user role from auth service
  const currentUser = authService.getCurrentUser();
  const roleId = currentUser?.role_id;

  useEffect(() => {
    if (!roleId) return;
    fetch(`http://localhost:4000/api/v1/features/role/${roleId}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authService.getToken()}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setAllowedFeatures(data.data.map((f: any) => f.feature_name));
        }
      });
  }, [roleId]);

  // Build main menu from allowed features
  const menuItems = allowedFeatures
    .filter((f) => f !== "system management") // system handled separately
    .map((feature) => featureToMenuItem[feature])
    .filter(Boolean);

  // If system management is allowed → show system section
  const systemItems = allowedFeatures.includes("system management")
    ? systemMenuItems
    : [];

  // Filtered menu items based on search
  const filteredMenu = [...menuItems, ...systemItems].filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleConfirm = () => {
    setShowDeactivateMessage(true);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setShowProfileModal(false);

    try {
      // Get the current user to extract userId
      const currentUser = authService.getCurrentUser();
      const userId = currentUser?.id || currentUser?.user_id;

      const token = localStorage.getItem("authToken");
      if (!token) return;

      if (userId) {
        // Call the backend logout API
        const response = await fetch(
          `http://localhost:4000/api/v1/auth/logout/${userId}`,
          {
            method: "GET"
          }
        );

        if (!response.ok) {
          throw new Error("Logout request failed");
        }

        const result = await response.json();
        console.log("Successfully logged out from server:", result);
      }

      // Clear local auth data
      await authService.logout();
      console.log("Successfully cleared local session");
    } catch (error) {
      console.error("Logout failed:", error);
      // Even if server logout fails, still clear local session
      await authService.logout();
    } finally {
      // Reset component state
      setShowDeactivateMessage(false);
      setIsLoggingOut(false);

      // Navigate to login page
      navigate("/");
    }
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
        <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-xl flex flex-col items-center max-w-sm w-full mx-4 border border-gray-200">
            {/* Warning Icon */}
            <div className="w-16 h-16 mb-6 bg-yellow-400 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white font-bold"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            {/* Title */}
            <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">
              Are you sure ?
            </h3>

            {/* Message */}
            <p className="text-sm text-gray-600 mb-8 text-center leading-relaxed">
              You are about to log out of the system. Do you want to continue?
            </p>

            {/* Buttons */}
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowDeactivateMessage(false)}
                className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                disabled={isLoggingOut}
              >
                No
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 px-6 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Logging out..." : "Yes"}
              </button>
            </div>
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
          {systemItems.length > 0 && (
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
                    .filter((item) => systemItems.includes(item))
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
                src={/*  currentUser?.profile_picture_url||*/ avatar}
                alt="Profile"
                className="h-10 w-10 rounded-full border-2 border-gray-200"
              />
              {!isCollapsed && (
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-700">
                    {currentUser?.name}
                  </p>
                  <p className="text-xs text-gray-500">{currentUser?.email}</p>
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
                      onClick={handleConfirm}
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
                      onClick={handleConfirm}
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
