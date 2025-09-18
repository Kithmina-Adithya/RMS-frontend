import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface UnsavedChangesContextType {
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (value: boolean) => void;
  checkUnsavedChanges: (navigationCallback: () => void) => boolean;
  showModal: boolean;
  setShowModal: (value: boolean) => void;
  pendingNavigation: (() => void) | null;
  setPendingNavigation: (callback: (() => void) | null) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextType | undefined>(undefined);

export const UnsavedChangesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  const checkUnsavedChanges = (navigationCallback: () => void) => {
    if (hasUnsavedChanges) {
      setPendingNavigation(() => navigationCallback);
      setShowModal(true);
      return false;
    }
    return true;
  };

  return (
    <UnsavedChangesContext.Provider value={{
      hasUnsavedChanges,
      setHasUnsavedChanges,
      checkUnsavedChanges,
      showModal,
      setShowModal,
      pendingNavigation,
      setPendingNavigation
    }}>
      {children}
    </UnsavedChangesContext.Provider>
  );
};

export const useUnsavedChangesContext = () => {
  const context = useContext(UnsavedChangesContext);
  if (!context) {
    throw new Error('useUnsavedChangesContext must be used within UnsavedChangesProvider');
  }
  return context;
};