import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Settings,
  SlidersHorizontal,
  ChevronDown,
  LogOut,
  Search,
  Activity,
  ChevronLeft,
  FileBadge,
  UserSearch,
  BarChart3,
  ListChecks,
  User,
} from "lucide-react";
import orelLogo from "../../assets/images/sidebar/rmsLogo.jpg";
import smallLogo from "../../assets/images/sidebar/rmsMiniLogo.jpeg";
import { authService } from "../../services/auth";
import api from "../../services/api";
import { useUnsavedChangesContext } from "../UnsavedChangesContext";

// Feature groups mapping (by prefix)
const featureGroups: Record<
  string,
  { icon: any; label: string; path: string; prefix?: string }
> = {
  Dashboard: { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  Users: { icon: Users, label: "Users", path: "/users", prefix: "UM" },
  Departments: {
    icon: Building2,
    label: "Departments",
    path: "/departments",
    prefix: "DM",
  },
  JobProfiles: {
    icon: Briefcase,
    label: "Job Profiles",
    path: "/job-profile",
    prefix: "JP",
  },
  Vacancies: {
    icon: FileBadge,
    label: "Vacancies",
    path: "/vacancy",
    prefix: "VM",
  },
  Candidates: {
    icon: UserSearch,
    label: "Candidates",
    path: "/candidates",
    prefix: "CM",
  },
};

// System management menu (with specific feature IDs)
const systemMenuItems = [
  {
    icon: ListChecks,
    label: "Assign Features",
    path: "/system/assignfeatures",
    featureId: "SM001",
  },
  {
    icon: Activity,
    label: "Activity Logs",
    path: "/system/logs",
    featureId: "SM002",
  },
  {
    icon: BarChart3,
    label: "Reports & Analytics",
    path: "/system/reports-analytics",
    featureId: "SM003",
  },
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
  const [imageError, setImageError] = useState(false);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(
    null
  );
  const [profilePictureTimestamp, setProfilePictureTimestamp] = useState<number | null>(
    null
  );
  const [hasFetchedProfilePicture, setHasFetchedProfilePicture] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<number | null>(null);
  //for unsaved changes
  const { checkUnsavedChanges } = useUnsavedChangesContext();

  //Create a navigation handler function becuse we need to check unsaved changes before navigating
  const handleNavigation = (path: string, event: React.MouseEvent) => {
    event.preventDefault();
    const canNavigate = checkUnsavedChanges(() => navigate(path));
    if (canNavigate) {
      navigate(path);
    }
  };

  // Get logged-in user and feature_ids
  const currentUser = authService.getCurrentUser();
  const allowedFeatureIds: string[] = currentUser?.feature_ids || [];

  // Build menu dynamically using prefixes
  const menuItems = Object.values(featureGroups).filter(
    (group) =>
      !group.prefix ||
      allowedFeatureIds.some((id) => id.startsWith(group.prefix!))
  );

  // Filter system management items based on specific feature IDs
  const systemItems = systemMenuItems.filter((item) =>
    allowedFeatureIds.includes(item.featureId)
  );

  // Apply search filter
  const filteredMenu = [...menuItems, ...systemItems].filter((item: any) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleConfirm = () => setShowDeactivateMessage(true);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setShowProfileModal(false);
    try {
      const userId = currentUser?.id || currentUser?.user_id;
      const token = localStorage.getItem("authToken");

      if (userId && token) {
        await api.get(`/auth/logout/${userId}`);
      }
      await authService.logout();
    } catch (error) {
      console.error("Logout failed:", error);
      await authService.logout();
    } finally {
      setShowDeactivateMessage(false);
      setIsLoggingOut(false);
      navigate("/");
    }
  };

  const profileRef = useRef<HTMLDivElement>(null);

  // Fetch profile picture from API
  const fetchProfilePicture = async () => {
    const now = Date.now();
    // Prevent fetching if last fetch was less than 5 seconds ago
    if (lastFetchTime && now - lastFetchTime < 5000) {
      return;
    }
    setLastFetchTime(now);

    try {
      const userId = currentUser?.id || currentUser?.user_id;
      if (userId) {
        const response = await api.get(`/users/${userId}`);
        setProfilePictureUrl(response.data.data?.profile_picture_url);
        setProfilePictureTimestamp(Date.now()); // Set timestamp when URL is fetched
        setImageError(false); // Reset error state when new URL is fetched
      }
    } catch (error) {
      console.error("Failed to fetch profile picture:", error);
      setProfilePictureUrl(null);
      setProfilePictureTimestamp(null);
      setImageError(true);
    }
  };

  useEffect(() => {
    if (currentUser && !hasFetchedProfilePicture) {
      fetchProfilePicture();
      setHasFetchedProfilePicture(true);
    }
  }, [currentUser, hasFetchedProfilePicture]);

  // Refresh profile picture when window gains focus (e.g., after updating in settings)
  useEffect(() => {
    const handleFocus = () => {
      if (currentUser && !profilePictureUrl && hasFetchedProfilePicture) {
        fetchProfilePicture();
      }
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [currentUser, profilePictureUrl, hasFetchedProfilePicture]);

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
      {/* Logout Confirmation */}
      {showDeactivateMessage && (
        <div className="fixed inset-0 bg-blue-100/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-xl flex flex-col items-center max-w-sm w-full mx-4 border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
              <span className="text-yellow-500 text-2xl font-semibold">!</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">
              Are you sure ?
            </h3>
            <p className="text-sm text-gray-600 mb-8 text-center leading-relaxed">
              You are about to log out of the system. Do you want to continue?
            </p>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => setShowDeactivateMessage(false)}
                className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
                disabled={isLoggingOut}
              >
                No
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 px-6 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 disabled:opacity-50"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Logging out..." : "Yes"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`${isCollapsed ? "w-20" : "w-64"
          } min-h-screen bg-white flex flex-col relative transition-all duration-300 shadow-md`}
      >
        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-4 bg-white rounded-full p-2 border border-gray-200 shadow-md z-50"
        >
          <ChevronLeft
            className={`h-4 w-4 text-gray-600 transform transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""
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

        {/* Search */}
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

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3">
          {/* Main Menu */}
          <div className="py-2">
            {filteredMenu
              .filter((item: any) => menuItems.includes(item))
              .map((item: any) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNavigation(item.path, e)}
                  className={`flex items-center ${isCollapsed ? "px-3 justify-center" : "px-4"
                    } py-2.5 text-gray-700 hover:rounded-lg mt-1 hover:bg-blue-50 hover:border-l-4 hover:border-red-500 px-6 flex items-center space-x-3 w-full ${location.pathname === item.path
                      ? "text-blue-700 bg-blue-50 border-l-4 border-red-500 rounded-lg"
                      : ""
                    }`}
                >
                  <item.icon className="h-5 w-5 min-w-[20px]" />
                  {!isCollapsed && (
                    <span className="text-sm ml-3">{item.label}</span>
                  )}
                </a>
              ))}
          </div>
          <br />
          <div className="border-t border-gray-300" />

          {/* System Management */}
          {systemItems.length > 0 && (
            <div className="py-2 mt-2">
              <button
                onClick={() => {
                  if (isCollapsed) setIsCollapsed(false);
                  setIsSystemOpen(!isSystemOpen);
                }}
                className={`w-full flex items-center ${isCollapsed ? "px-3 justify-center" : "px-4"
                  } py-2.5 text-gray-700 hover:bg-gray-50 rounded-xl`}
              >
                <SlidersHorizontal className="h-5 w-5 min-w-[20px]" />
                {!isCollapsed && (
                  <>
                    <span className="text-sm ml-3">System Management</span>
                    <ChevronDown
                      className={`ml-auto h-4 w-4 transform transition-transform ${isSystemOpen ? "rotate-180" : ""
                        }`}
                    />
                  </>
                )}
              </button>

              {isSystemOpen && !isCollapsed && (
                <div className="mt-1 pl-4">
                  {filteredMenu
                    .filter((item: any) => systemItems.includes(item))
                    .map((item: any) => (
                      <a
                        key={item.path}
                        href={item.path}
                        onClick={(e) => handleNavigation(item.path, e)}
                        className={`flex items-center px-4 py-2 text-sm text-gray-500 hover:bg-blue-50 hover:rounded-lg mt-1 hover:bg-blue-50 hover:border-l-4 hover:border-red-500 px-6 flex items-center space-x-3 w-full ${location.pathname === item.path
                          ? "text-blue-700 bg-blue-50 border-l-4 border-red-500 rounded-lg"
                          : ""
                          }`}
                      >
                        <item.icon className="h-4 w-4 mr-3" />
                        {item.label}
                      </a>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* No Results */}
          {filteredMenu.length === 0 && (
            <div className="px-4 py-6 text-gray-500 text-sm text-center">
              No results found
            </div>
          )}
        </nav>

        {/* Profile */}
        <div className="mx-3 my-3 mt-auto relative" ref={profileRef}>
          <div className="border border-gray-200 rounded-lg">
            <button
              onClick={() => setShowProfileModal(!showProfileModal)}
              className={`w-full p-1 flex items-center ${isCollapsed ? "justify-center" : ""
                }`}
            >
              {profilePictureUrl && !imageError ? (
                <img
                  src={`${profilePictureUrl}?t=${profilePictureTimestamp}`}
                  alt="Profile"
                  className="h-10 w-10 rounded-full border-2 border-gray-200"
                  onError={() => setImageError(true)}
                />
              ) : (
                <User className="w-10 h-10 text-gray-400" />
              )}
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
                  <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 rounded-ld py-1 px-1 z-50">
                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowProfileModal(false)}
                    >
                      <User className="h-4 w-4 mr-3" />
                      My Profile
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
