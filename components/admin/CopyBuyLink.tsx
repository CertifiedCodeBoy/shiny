'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n } from '@/components/shiny/I18nProvider';

export function CopyBuyLink({ slug }: { slug: string }) {
  const { dict } = useI18n();
  const t = dict.admin.copyLink;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = `${window.location.origin}/buy/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.prompt, url);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="max-w-full truncate border border-warm-200 bg-warm-50 px-2 py-1 text-xs text-warm-600 dark:border-warm-800 dark:bg-warm-900 dark:text-warm-300">
        /buy/{slug}
      </code>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-8 items-center gap-1.5 border border-warm-300 px-3 text-[0.6875rem] uppercase tracking-[0.1em] text-warm-700 transition-colors hover:border-warm-700 dark:border-warm-700 dark:text-warm-200 dark:hover:border-warm-400"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {copied ? t.copied : t.copy}
      </button>
    </div>
  );
}
