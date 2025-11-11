import { createContext, useContext, useState, useCallback, useMemo } from 'react';

const ScreensaverContext = createContext();

export function ScreensaverProvider({ children }) {
  const [isBlocked, setIsBlocked] = useState(false);

  const blockScreensaver = useCallback(() => setIsBlocked(true), []);
  const unblockScreensaver = useCallback(() => setIsBlocked(false), []);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    isBlocked,
    blockScreensaver,
    unblockScreensaver,
  }), [isBlocked, blockScreensaver, unblockScreensaver]);

  return (
    <ScreensaverContext.Provider value={contextValue}>
      {children}
    </ScreensaverContext.Provider>
  );
}

export function useScreensaver() {
  const context = useContext(ScreensaverContext);
  if (!context) {
    throw new Error('useScreensaver must be used within ScreensaverProvider');
  }
  return context;
}

