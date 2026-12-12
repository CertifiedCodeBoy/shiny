'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BrandWordmark } from '@/components/shiny/BrandWordmark';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-screen w-full place-items-center bg-warm-50 px-5 text-center dark:bg-warm-950">
      <div className="max-w-md">
        <BrandWordmark className="text-3xl tracking-[0.2em]" />
        <p className="mt-10 text-xs uppercase tracking-[0.24em] text-primary-600 dark:text-primary-300">
          Something went wrong
        </p>
        <h1 className="mt-3 font-display text-3xl font-medium">
          We couldn’t load this page
        </h1>
        <p className="mt-3 text-sm leading-7 text-warm-600 dark:text-warm-300">
          Please try again. If the problem continues, return to the store and
          try again later.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <button
            onClick={reset}
            className="h-11 bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
          >
            Try again
          </button>
          <Link
            href="/store"
            className="inline-flex h-11 items-center border border-warm-300 px-5 text-xs uppercase tracking-[0.12em] dark:border-warm-700"
          >
            Back to store
          </Link>
        </div>
      </div>
    </div>
  );
}
