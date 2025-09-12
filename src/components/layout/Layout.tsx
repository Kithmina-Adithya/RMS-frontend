import React from 'react';
import Sidebar from './Sidebar';
import HeaderNav from './HeaderNav';
import UnsavedChangesModal from '../unSavedChangesModal';
import { useUnsavedChangesContext } from '../UnsavedChangesContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {

  const { showModal, setShowModal, pendingNavigation, setPendingNavigation,setHasUnsavedChanges } =useUnsavedChangesContext();

  const handleStay = () => {
    setShowModal(false);
    setPendingNavigation(null);
  };

  const handleLeave = () => {
    setHasUnsavedChanges(false);
    setShowModal(false);
    if (pendingNavigation) pendingNavigation();
    setPendingNavigation(null);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <HeaderNav />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
        
      </div>
      <UnsavedChangesModal
        isOpen={showModal}
        onStay={handleStay}
        onLeave={handleLeave}
      />
    </div>
    
  );
};

export default Layout;