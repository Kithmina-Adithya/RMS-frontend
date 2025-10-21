import React, { useEffect, useState } from "react";
import HRDashboard from "./hrDashboard";
import AdminDashboard from "./adminDashboard";


const Dashboard: React.FC = () => {
  const [roleId, setRoleId] = useState<number | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      setRoleId(user.role_id);
    }
  }, []);

  if (roleId === null) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  switch (roleId) {
    case 1:
      return <AdminDashboard />;
    case 2:
      return <HRDashboard />;
    default:
      return (
        <div className="p-6">
          <h1 className="text-xl font-semibold text-red-600">
            Unknown Role — No dashboard available.
          </h1>
        </div>
      );
  }
};

export default Dashboard;
