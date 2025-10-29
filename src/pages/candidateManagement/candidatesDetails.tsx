import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

import PendingComponent from "./pendingComponent";
import SelectedComponent from "./selectedComponent";
import InterviewsComponent from "./interviewsComponent";
import InterviewDoneComponent from "./interviewDoneComponent";
import ApprovedComponent from "./approvedComponent";
import RecruitedComponent from "./recruitedComponent";
import RejectedComponent from "./rejectedComponent";

const CandidatesDetails = () => {
  const [activeTab, setActiveTab] = useState("");
  const [jobProfileTitle, setJobProfileTitle] = useState<string>("");

  // Track which tabs have data
  const [tabsWithData, setTabsWithData] = useState<Record<string, boolean>>({});

  // Update data status when a tab fetches its data
  const handleDataStatus = (tabName: string, hasData: boolean) => {
    setTabsWithData((prev) => ({ ...prev, [tabName]: hasData }));
  };

  const [filteredTabs, setFilteredTabs] = useState<any[]>([]);

  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { vacancyId, jobProfileTitle: passedTitle } = location.state || {};

  useEffect(() => {
    if (!vacancyId && !id) {
      navigate("/candidates");
      return;
    }
  
    setJobProfileTitle(passedTitle || "Candidates");
  
    // ✅ Get user data from localStorage
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      const roleId = user.role_id;
  
      // ✅ Define all tabs
      const allTabs = [
        { name: "Pending", component: PendingComponent },
        { name: "Shortlisted", component: SelectedComponent },
        { name: "Interviews", component: InterviewsComponent },
        { name: "Interview Done", component: InterviewDoneComponent },
        { name: "Approved", component: ApprovedComponent },
        { name: "Recruited", component: RecruitedComponent },
        { name: "Rejected", component: RejectedComponent },
      ];
  
      // ✅ Filter tabs based on role_id
      let allowedTabs = allTabs;
      if (roleId === 4) {
        allowedTabs = [
          { name: "Pending", component: PendingComponent },
          { name: "Interviews", component: InterviewsComponent },
        ];
      }
  
      setFilteredTabs(allowedTabs);
  
      // ✅ Set default active tab (Pending)
      if (!activeTab) {
        setActiveTab("Pending");
      }
    } else {
      // If no user found, fallback to default tabs
      const defaultTabs = [
        { name: "Pending", component: PendingComponent },
        { name: "Interviews", component: InterviewsComponent },
      ];
      setFilteredTabs(defaultTabs);
  
      // ✅ Default to Pending tab
      if (!activeTab) {
        setActiveTab("Pending");
      }
    }
  }, [vacancyId, passedTitle, id, navigate]);
  

  const ActiveComponent =
    filteredTabs.find((tab) => tab.name === activeTab)?.component ||
    PendingComponent;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {jobProfileTitle} Candidates
          </h1>
          <p className="text-sm text-gray-600">
            Manage all Candidates with ease. Upload CV, Select, Interview
            Schedule, Reschedule, Interview Feedback, Approve or Reject, and
            Recruit Candidates manage flow of recruiting candidates for each
            vacancy efficiently.
          </p>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-4">
          <div className="flex border-none shadow-sm w-full">
            {filteredTabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`relative flex-1 px-6 py-3 text-sm font-medium text-center transition-colors ${
                  activeTab === tab.name
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {/* Blue dot indicator */}
                {tabsWithData[tab.name] && (
                  <span className="absolute top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full"></span>
                )}
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {filteredTabs.map((tab) => {
            const TabComponent = tab.component;
            return (
              <div
                key={tab.name}
                className={`${activeTab === tab.name ? "block" : "hidden"}`}
              >
                <TabComponent
                  vacancyId={vacancyId || id}
                  jobProfileTitle={jobProfileTitle}
                  onDataStatusChange={(hasData: boolean) =>
                    handleDataStatus(tab.name, hasData)
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CandidatesDetails;
