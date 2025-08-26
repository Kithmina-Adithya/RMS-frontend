import React, { useState, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import notFound from '../assets/images/assignFeatures/NotFound.png';

// Define role keys
type RoleKey = 'departmentHead' | 'hrHead' | 'admin' | 'departmentUser';

// Define permissions type for each feature
type Permissions = {
  [feature: string]: {
    [key in RoleKey]: boolean;
  };
};

const AssignFeaturesContent: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [filteredFeatures, setFilteredFeatures] = useState<string[]>([]);

  const ITEMS_PER_PAGE = 20;

  // Extended sample data - replace with your actual data
  const allFeatures: string[] = [
    'Add Users', 'Add Departments', 'Edit Users', 'Edit Departments', 'Add Job Profile',
    'Edit Job Profile', 'Schedule Interviews', 'View Departments', 'Delete Users', 'Delete Departments',
    'View Users', 'Manage Permissions', 'Export Data', 'Import Data', 'Generate Reports',
    'View Reports', 'Manage Settings', 'System Configuration', 'Backup Data', 'Restore Data',
    'User Analytics', 'Department Analytics', 'Performance Metrics', 'Audit Logs', 'Email Notifications',
    'SMS Notifications', 'Calendar Management', 'Event Scheduling', 'Task Assignment', 'Project Management',
    'Document Management', 'File Upload', 'File Download', 'Version Control', 'Approval Workflow',
    'Review Process', 'Quality Assurance', 'Training Management', 'Certification Tracking', 'Compliance Monitoring',
    'Risk Assessment', 'Security Management', 'Access Control', 'Password Management', 'Session Management',
    'Login Monitoring', 'Activity Tracking', 'Performance Reviews', 'Goal Setting', 'KPI Tracking',
    'Salary Management', 'Bonus Calculation', 'Leave Management', 'Attendance Tracking', 'Time Logging',
    'Overtime Calculation', 'Holiday Management', 'Shift Scheduling', 'Resource Allocation', 'Budget Planning',
    'Cost Analysis', 'Invoice Generation', 'Payment Processing', 'Vendor Management', 'Customer Management'
  ];

  // Permissions state with proper type
  const [permissions, setPermissions] = useState<Permissions>(() => {
    const initialPermissions: Permissions = {};
    allFeatures.forEach(feature => {
      initialPermissions[feature] = {
        departmentHead: Math.random() > 0.5,
        hrHead: Math.random() > 0.5,
        admin: Math.random() > 0.3,
        departmentUser: Math.random() > 0.7
      };
    });
    return initialPermissions;
  });

  // Filter features based on search term
  useEffect(() => {
    const filtered = allFeatures.filter(feature =>
      feature.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFeatures(filtered);
    setCurrentPage(1); // Reset to first page when searching
  }, [searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredFeatures.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentFeatures = filteredFeatures.slice(startIndex, endIndex);

  // Handle permission toggle
  const handlePermissionChange = (feature: string, role: RoleKey) => {
    setPermissions(prev => {
      const newPermissions: Permissions = {
        ...prev,
        [feature]: {
          ...prev[feature],
          [role]: !prev[feature]?.[role]
        }
      };

      console.log(
        `Permission changed: ${getRoleDisplayName(role)} ${
          newPermissions[feature][role] ? 'granted' : 'revoked'
        } access to ${feature}`
      );

      return newPermissions;
    });
  };

  // Map role key → display name
  const getRoleDisplayName = (roleKey: RoleKey): string => {
    const roleMap: Record<RoleKey, string> = {
      departmentHead: 'Department Head',
      hrHead: 'HR Head',
      admin: 'Admin',
      departmentUser: 'Department User'
    };
    return roleMap[roleKey];
  };

  // Generate page numbers for pagination
  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const roles: { key: RoleKey; label: string }[] = [
    { key: 'departmentHead', label: 'Department Head' },
    { key: 'hrHead', label: 'HR Head' },
    { key: 'admin', label: 'Admin' },
    { key: 'departmentUser', label: 'Department User' }
  ];

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Assign Features</h1>
        <p className="text-gray-600">
          Manage all platform users with ease. Add, update, and control user access to maintain a secure and organized system.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by Feature name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
          <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
      </div>

      {/* Permissions Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">
                  Feature List
                </th>
                {roles.map(role => (
                  <th key={role.key} className="px-6 py-4 w-1/6 text-center text-sm font-medium text-gray-700">
                    {role.label}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
        
        {/* Scrollable Table Body */}
        <div className="overflow-auto max-h-96">
          <table className="w-full">
            <tbody className="divide-y divide-gray-200">
              {currentFeatures.length > 0 ? (
                currentFeatures.map((feature, index) => (
                  <tr key={`${feature}-${startIndex + index}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900 w-1/3">
                      {feature}
                    </td>
                    {roles.map(role => (
                      <td key={role.key} className="px-6 py-4 text-center w-1/6">
                        <label className="inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={permissions[feature]?.[role.key] || false}
                            onChange={() => handlePermissionChange(feature, role.key)}
                            className="w-5 h-5 accent-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                          />
                        </label>
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
    <div className="flex flex-col items-center justify-center">
      <img
        src={notFound}
        alt="Background"
        className="w-32 h-32 object-cover mb-4"
      />
      <h1 className="text-black font-bold text-xl">No Results Found</h1>
      <p className="text-black" >We couldn’t find what you searched for. Try searching again.</p>
    </div>
  </td>
</tr>

              )}
            </tbody>
          </table>
          {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="mr-2">←</span>
              Previous
            </button>
            
            <div className="flex items-center space-x-2">
              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' && setCurrentPage(page)}
                  disabled={page === '...'}
                  className={`px-3 py-2 text-sm rounded ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : page === '...'
                      ? 'text-gray-400 cursor-default'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <span className="ml-2">→</span>
            </button>
          </div>
          
          
          
        </div>
        </div>

      </div>
    </div>
  );
};

export default AssignFeaturesContent;
