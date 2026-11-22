'use client';

import { useState } from 'react';
import type { CategoryNode, Product } from '@/data/shiny/types';
import { StoreHeader } from './StoreHeader';
import { StoreFooter } from './StoreFooter';
import { CartDrawer } from './CartDrawer';
import { InformationDrawer } from './InformationDrawer';
import { MobileNavigationDrawer } from './MobileNavigationDrawer';
import { SearchOverlay } from './SearchOverlay';

export function StoreShell({
  children,
  categories,
  products,
}: {
  children: React.ReactNode;
  categories: CategoryNode[];
  products: Product[];
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoId, setInfoId] = useState('FAQ');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const openInfo = (id: string) => {
    setInfoId(id);
    setInfoOpen(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-warm-50 text-warm-900 transition-colors dark:bg-warm-950 dark:text-warm-100">
      <StoreHeader
        categories={categories}
        onSearch={() => setSearchOpen(true)}
        onOpenMobileNav={() => setMobileNavOpen(true)}
      />

      <main className="flex-1">{children}</main>

      <StoreFooter categories={categories} onInfo={openInfo} />

      <CartDrawer />

      <InformationDrawer
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        activeId={infoId}
        onSelect={setInfoId}
      />

      <MobileNavigationDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        categories={categories}
        onInfo={openInfo}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
      />
    </div>
  );
}
