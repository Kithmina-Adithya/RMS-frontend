import React, { useEffect } from 'react';
import { Bell, X } from 'lucide-react';

interface ToastProps {
  message: string;
  onClose: () => void;
  isVisible: boolean;
  onClick?: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, onClose, isVisible, onClick }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // Auto close after 5 seconds

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-2 duration-300 cursor-pointer"
      onClick={onClick}
    >
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-[400px]">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Bell className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">New Notification</p>
            <p className="text-sm text-gray-600 mt-1">{message}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
