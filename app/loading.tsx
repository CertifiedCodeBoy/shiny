import { BrandWordmark } from '@/components/shiny/BrandWordmark';

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading SHINY"
      className="fixed inset-0 z-[120] grid place-items-center bg-warm-50/95 backdrop-blur-sm dark:bg-warm-950/95"
    >
      <div className="flex w-56 flex-col items-center">
        <div className="shiny-loading-orbit mb-6 grid h-16 w-16 place-items-center rounded-full border border-primary-300 dark:border-primary-800">
          <span className="h-3 w-3 rotate-45 bg-primary-500 shadow-[0_0_24px_rgba(187,130,101,0.8)]" />
        </div>
        <BrandWordmark className="text-2xl tracking-[0.24em]" />
        <div className="shiny-loading-track mt-6 h-[2px] w-full overflow-hidden bg-warm-200 dark:bg-warm-800">
          <div className="shiny-loading-bar h-full w-2/5 bg-primary-500" />
        </div>
        <span className="sr-only">Loading page</span>
      </div>
    </div>
  );
}
