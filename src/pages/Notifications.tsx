import React, { useState, useEffect } from "react";
import {
  Bell,
  Check,
  Trash2,
  Filter,
  CheckSquare,
  Square,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { notificationService } from "../services/api";
import { authService } from "../services/auth";

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
}

interface ApiNotification {
  id: number;
  userId: number;
  username: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<
    Notification[]
  >([]);
  const [selectedNotifications, setSelectedNotifications] = useState<
    Set<string>
  >(new Set());
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchNotifications();

    const handleNotificationUpdate = () => {
      fetchNotifications(false);
    };

    window.addEventListener("notificationUpdated", handleNotificationUpdate);

    // Poll for new notifications every 30 seconds (silent fetch)
    const interval = setInterval(() => {
      fetchNotifications(false);
    }, 30000);

    return () => {
      window.removeEventListener(
        "notificationUpdated",
        handleNotificationUpdate
      );
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    applyFilter();
  }, [notifications, filter]);

  const fetchNotifications = async (showLoading: boolean = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const user = authService.getCurrentUser();
      if (!user) {
        console.error("No user found");
        return;
      }

      const response = await notificationService.getNotifications(user.id);
      if (response.success && response.data) {
        // Sort by createdAt descending (newest first)
        const sortedData = response.data.sort(
          (a: ApiNotification, b: ApiNotification) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        const mappedNotifications: Notification[] = sortedData.map(
          (apiNotif: ApiNotification) => ({
            id: apiNotif.id.toString(),
            title: apiNotif.message,
            time: formatTimeAgo(apiNotif.createdAt),
            read: apiNotif.isRead,
            type: "info" as const,
          })
        );
        setNotifications(mappedNotifications);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60)
      return `${diffInMinutes} minute${diffInMinutes !== 1 ? "s" : ""} ago`;
    if (diffInHours < 24)
      return `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`;
    if (diffInDays < 7)
      return `${diffInDays} day${diffInDays !== 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const applyFilter = () => {
    let filtered = notifications;
    if (filter === "unread") {
      filtered = notifications.filter((n) => !n.read);
    } else if (filter === "read") {
      filtered = notifications.filter((n) => n.read);
    }
    setFilteredNotifications(filtered);
  };

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(parseInt(id));
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      window.dispatchEvent(new CustomEvent("notificationUpdated"));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      await notificationService.deleteNotification(parseInt(id), user.id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setSelectedNotifications((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
      window.dispatchEvent(new CustomEvent("notificationUpdated"));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      await notificationService.markAllAsRead(user.id);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      window.dispatchEvent(new CustomEvent("notificationUpdated"));
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const selectAll = () => {
    setSelectedNotifications(new Set(filteredNotifications.map((n) => n.id)));
  };

  const deselectAll = () => {
    setSelectedNotifications(new Set());
  };

  const deleteSelected = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      const idsToDelete = Array.from(selectedNotifications).map((id) =>
        parseInt(id)
      );
      await Promise.all(
        idsToDelete.map((id) =>
          notificationService.deleteNotification(id, user.id)
        )
      );
      setNotifications((prev) =>
        prev.filter((n) => !selectedNotifications.has(n.id))
      );
      setSelectedNotifications(new Set());
      window.dispatchEvent(new CustomEvent("notificationUpdated"));
    } catch (error) {
      console.error("Error deleting selected notifications:", error);
    }
  };

  const deleteAllNotifications = async () => {
    try {
      const user = authService.getCurrentUser();
      if (!user) return;

      await notificationService.deleteAllNotifications(user.id);
      setNotifications([]);
      setSelectedNotifications(new Set());
      window.dispatchEvent(new CustomEvent("notificationUpdated"));
    } catch (error) {
      console.error("Error deleting all notifications:", error);
    }
  };

  const toggleSelection = (id: string) => {
    setSelectedNotifications((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        <p className="mt-4 text-gray-600 font-medium">
          Loading notifications...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-xl shadow-lg">
                <Bell className="h-6 w-6 text-black" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Notifications
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {unreadCount > 0 ? (
                    <span className="font-medium text-blue-600">
                      {unreadCount} unread notification
                      {unreadCount !== 1 ? "s" : ""}
                    </span>
                  ) : (
                    "You're all caught up!"
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-3 bg-white text-gray-500 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-all disabled:opacity-50 "
              title="Refresh notifications"
            >
              <RefreshCw
                className={`h-5 w-5 inline mr-1.5 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Filter */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-gray-700">
                <Filter className="h-5 w-5" />
                <span className="text-sm font-semibold">Filter:</span>
              </div>
              <div className="relative">
                <select
                  value={filter}
                  onChange={(e) =>
                    setFilter(e.target.value as "all" | "unread" | "read")
                  }
                  className="appearance-none px-4 py-2 pr-10 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer hover:bg-gray-100"
                >
                  <option value="all">All ({notifications.length})</option>
                  <option value="unread">Unread ({unreadCount})</option>
                  <option value="read">
                    Read ({notifications.length - unreadCount})
                  </option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 active:scale-95 transition-all shadow-sm hover:shadow-md"
                >
                  <Check className="h-4 w-4 inline mr-1.5" />
                  Mark All Read
                </button>
              )}

              {selectedNotifications.size > 0 ? (
                <>
                  <button
                    onClick={deselectAll}
                    className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 active:scale-95 transition-all"
                  >
                    Deselect All
                  </button>
                  {selectedNotifications.size ===
                  filteredNotifications.length ? (
                    <button
                      onClick={deleteAllNotifications}
                      className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 active:scale-95 transition-all shadow-sm hover:shadow-md"
                    >
                      <Trash2 className="h-4 w-4 inline mr-1.5" />
                      Delete All
                    </button>
                  ) : (
                    <button
                      onClick={deleteSelected}
                      className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 active:scale-95 transition-all shadow-sm hover:shadow-md"
                    >
                      <Trash2 className="h-4 w-4 inline mr-1.5" />
                      Delete ({selectedNotifications.size})
                    </button>
                  )}
                </>
              ) : (
                filteredNotifications.length > 0 && (
                  <button
                    onClick={selectAll}
                    className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 active:scale-95 transition-all"
                  >
                    <CheckSquare className="h-4 w-4 inline mr-1.5" />
                    Select All
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-white rounded-xl shadow-sm border transition-all hover:shadow-md ${
                  !notification.read
                    ? "border-blue-200 bg-blue-50/30"
                    : "border-gray-200"
                } ${
                  selectedNotifications.has(notification.id)
                    ? "ring-2 ring-blue-400"
                    : ""
                }`}
              >
                <div className="p-4 sm:p-5">
                  <div className="flex items-start space-x-3 sm:space-x-4">
                    {/* Selection Checkbox */}
                    <div className="flex-shrink-0 pt-0.5">
                      <button
                        onClick={() => toggleSelection(notification.id)}
                        className="p-1 rounded hover:bg-gray-100 transition-colors"
                        aria-label="Select notification"
                      >
                        {selectedNotifications.has(notification.id) ? (
                          <CheckSquare className="h-5 w-5 text-blue-600" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>

                    {/* Notification Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-600 text-white">
                                New
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed mb-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 font-medium">
                            {notification.time}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="relative p-2.5 text-gray-500 rounded-full transition-all group"
                              title="Mark as read"
                              aria-label="Mark as read"
                            >
                              <div className="absolute inset-0 bg-gray-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity"></div>
                              <Check className="h-5 w-5 relative z-10 group-hover:text-green-600 transition-colors" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="relative p-2.5 text-gray-500 rounded-full transition-all group"
                            title="Delete notification"
                            aria-label="Delete notification"
                          >
                            <div className="absolute inset-0 bg-gray-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity"></div>
                            <Trash2 className="h-5 w-5 relative z-10 group-hover:text-red-600 transition-colors" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-16 px-6">
              <div className="max-w-sm mx-auto">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No notifications
                </h3>
                <p className="text-gray-500">
                  {filter === "all"
                    ? "You're all caught up! Check back later for updates."
                    : `No ${filter} notifications at the moment.`}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
