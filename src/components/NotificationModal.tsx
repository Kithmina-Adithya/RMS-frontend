import React from "react";
import { Bell, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface NotificationModalProps {
  isVisible: boolean;
  onClose: () => void;
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isVisible, onClose }) => {
  const navigate = useNavigate();

  // Mock notifications data - replace with actual API data
  const notifications: Notification[] = [
    {
      id: "1",
      title: "New User Registration",
      message: "A new user has registered in the system",
      time: "2 minutes ago",
      read: false,
    },
    {
      id: "2",
      title: "System Update",
      message: "System maintenance completed successfully",
      time: "1 hour ago",
      read: false,
    },
    {
      id: "3",
      title: "Vacancy Posted",
      message: "New vacancy posted for Software Engineer",
      time: "3 hours ago",
      read: true,
    },
    {
      id: "4",
      title: "Application Received",
      message: "New application received for Marketing Manager",
      time: "5 hours ago",
      read: true,
    },
    {
      id: "5",
      title: "Interview Scheduled",
      message: "Interview scheduled for tomorrow at 10 AM",
      time: "1 day ago",
      read: true,
    },
  ];

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4" onClick={onClose}>
      <div className="w-96 bg-white rounded-lg shadow-lg border border-gray-200" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Bell className="h-5 w-5 text-gray-600" />
          <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Notifications List */}
      <div className="max-h-64 overflow-y-auto">
        {notifications.length > 0 ? (
          notifications.slice(0, 5).map((notification) => (
            <div
              key={notification.id}
              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                !notification.read ? "bg-blue-50" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {notification.title}
                  </p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {notification.time}
                  </p>
                </div>
                {!notification.read && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2 mt-1"></div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center">
            <Bell className="h-8 w-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No notifications</p>
            <p className="text-xs text-gray-400 mt-1">
              You're all caught up!
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={() => {
              onClose();
              navigate('/notifications');
            }}
            className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            View All Notifications
          </button>
        </div>
      )}
      </div>
    </div>
  );
};

export default NotificationModal;
