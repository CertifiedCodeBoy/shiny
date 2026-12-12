'use client';

import { createContext, useContext, useState } from 'react';

type StoreUiState = {
  infoOpen: boolean;
  setInfoOpen: (open: boolean) => void;
  infoId: string;
  setInfoId: (id: string) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

const StoreUiContext = createContext<StoreUiState | null>(null);

export function StoreUiProvider({ children }: { children: React.ReactNode }) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoId, setInfoId] = useState('FAQ');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <StoreUiContext.Provider
      value={{
        infoOpen,
        setInfoOpen,
        infoId,
        setInfoId,
        mobileNavOpen,
        setMobileNavOpen,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </StoreUiContext.Provider>
  );
}

export function useStoreUi() {
  const context = useContext(StoreUiContext);
  if (!context) throw new Error('useStoreUi must be used inside StoreUiProvider');
  return context;
}
