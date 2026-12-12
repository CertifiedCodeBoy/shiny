'use client';

import { useEffect, useId, useRef } from 'react';
import { cn } from '@/lib/utils';

export function DrawerShell({
  open,
  onClose,
  side,
  title,
  children,
  widthClass,
}: {
  open: boolean;
  onClose: () => void;
  side: 'left' | 'right';
  title: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    const focusTarget = panelRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusTarget?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-[100]',
        !open && 'invisible pointer-events-none',
      )}
      aria-hidden={!open}
    >
      <div
        className={cn(
          'absolute inset-0 bg-warm-950/35 transition-opacity duration-300 dark:bg-black/60',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        inert={!open}
        className={cn(
          'absolute top-0 z-[110] flex h-[100dvh] w-full flex-col bg-warm-50 shadow-2xl transition-transform duration-300 ease-out dark:bg-warm-900',
          side === 'right' ? 'end-0' : 'start-0',
          open
            ? 'translate-x-0'
            : side === 'right'
              ? 'translate-x-full rtl:-translate-x-full'
              : '-translate-x-full rtl:translate-x-full',
          widthClass,
        )}
      >
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
        {children}
      </aside>
    </div>
  );
}
