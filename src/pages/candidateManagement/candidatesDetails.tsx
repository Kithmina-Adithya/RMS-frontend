import React, { useState,useEffect } from 'react';
import { useParams, useLocation, useNavigate } from "react-router-dom";


import PendingComponent from './pendingComponent';'./pendingComponent';
import SelectedComponent from './selectedComponent';
import InterviewsComponent from './interviewsComponent';
import InterviewDoneComponent from './interviewDoneComponent';
import ApprovedComponent from './approvedComponent';
import RecruitedComponent from './recruitedComponent';
import RejectedComponent from './rejectedComponent';

const CandidatesDetails = () => {
  const [activeTab, setActiveTab] = useState("Pending");
  const [jobProfileTitle, setJobProfileTitle] = useState<string>("");

  const { id } = useParams(); // catches /candidates/candidatesDetails/:id
  const location = useLocation();
  const navigate = useNavigate();

  // get data passed via navigate
  const { vacancyId, jobProfileTitle: passedTitle } = location.state || {};

  useEffect(() => {
    // if user navigates directly via URL and no data is passed
    if (!vacancyId && !id) {
      navigate("/candidates");
      return;
    }

    // set title from state if available
    if (passedTitle) {
      setJobProfileTitle(passedTitle);
    } else {
      // fallback — optionally you can fetch vacancy by id here
      setJobProfileTitle("Candidates");
    }
  }, [vacancyId, passedTitle, id, navigate]);

  const tabs = [
    { name: "Pending", component: PendingComponent },
    { name: "Short Listed", component: SelectedComponent },
    { name: "Interviews", component: InterviewsComponent },
    { name: "Interview Done", component: InterviewDoneComponent },
    { name: "Approved", component: ApprovedComponent },
    { name: "Recruited", component: RecruitedComponent },
    { name: "Rejected", component: RejectedComponent },
  ];

  const ActiveComponent =
    tabs.find((tab) => tab.name === activeTab)?.component || PendingComponent;

    
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {jobProfileTitle} Candidates
          </h1>
          <p className="text-sm text-gray-600">
            Manage all Candidates with ease. Upload CV, Select, Interview Schedule, Reschedule, Interview Feedback, Approve or Reject, and Recruit Candidates manage flow of recruiting candidates for each vacancy efficiently.
          </p>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-4">
          <div className="flex border-b overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.name
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content - This is where your different components will render */}
        <div className="bg-white rounded-lg shadow-sm">
          {/* you can pass vacancyId as prop to load specific candidates */}
          <ActiveComponent vacancyId={vacancyId || id} />
        </div>
      </div>
    </div>
  );
};

export default CandidatesDetails;