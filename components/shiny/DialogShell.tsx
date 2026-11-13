'use client';

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from './I18nProvider';

export function DialogShell({
  open,
  onClose,
  title,
  children,
  className,
  hideHeader = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  hideHeader?: boolean;
}) {
  const { dict } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);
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
      'input, button, [href], select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusTarget?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-8"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-warm-950/40 backdrop-blur-sm dark:bg-black/70"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto bg-warm-50 p-6 shadow-2xl transition-colors dark:bg-warm-900 sm:p-8',
          className,
        )}
      >
        {!hideHeader ? (
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-warm-200 pb-4 dark:border-warm-800">
            <h2
              id={titleId}
              className="font-display text-2xl font-medium tracking-[-0.01em]"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.search.close}
              className="inline-flex h-9 w-9 items-center justify-center text-warm-600 transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 dark:text-warm-300 dark:hover:text-primary-300"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}
