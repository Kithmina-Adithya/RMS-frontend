import React, { useState } from 'react';
import PendingComponent from './pendingComponent';'./pendingComponent';
import SelectedComponent from './selectedComponent';

// These would be your actual components for each tab
// For now, they're placeholder components


const InterviewsComponent = () => <div className="p-6">Interviews content here...</div>;
const InterviewDoneComponent = () => <div className="p-6">Interview Done content here...</div>;
const FeedbackDoneComponent = () => <div className="p-6">Feedback Done content here...</div>;
const ApprovedComponent = () => <div className="p-6">Approved content here...</div>;
const RecruitedComponent = () => <div className="p-6">Recruited content here...</div>;
const RejectedComponent = () => <div className="p-6">Rejected content here...</div>;

const CandidatesDetails = () => {
  const [activeTab, setActiveTab] = useState('Pending');

  const tabs = [
    { name: 'Pending', component: PendingComponent },
    { name: 'Selected', component: SelectedComponent },
    { name: 'Interviews', component: InterviewsComponent },
    { name: 'Interview Done', component: InterviewDoneComponent },
    { name: 'Feedback Done', component: FeedbackDoneComponent },
    { name: 'Approved', component: ApprovedComponent },
    { name: 'Recruited', component: RecruitedComponent },
    { name: 'Rejected', component: RejectedComponent }
  ];

  // Get the active component to render
  const ActiveComponent = tabs.find(tab => tab.name === activeTab)?.component || PendingComponent;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Software Engineer Candidates</h1>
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
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
};

export default CandidatesDetails;