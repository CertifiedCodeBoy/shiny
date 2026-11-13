import Link from 'next/link';
import { BrandWordmark } from '@/components/shiny/BrandWordmark';
import { primaryButton } from '@/lib/shiny';

export default function NotFound() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-warm-50 px-4 text-center dark:bg-warm-950">
      <BrandWordmark className="text-4xl" />
      <p className="mt-8 font-display text-6xl font-medium">404</p>
      <h1 className="mt-4 font-display text-2xl font-medium">
        This page could not be found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-warm-600 dark:text-warm-300">
        The page may have moved, or the link may be incorrect. Continue
        browsing the collection below.
      </p>
      <Link href="/store" className={`${primaryButton} mt-8`}>
        Back to the store
      </Link>
    </div>
  );
}
