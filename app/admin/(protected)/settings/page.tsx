import {
  getDefaultDeliveryFeeDzd,
  getDeliveryFees,
} from '@/lib/pricing';
import {
  updateDeliveryFeeAction,
  updateDeliveryFeesAction,
} from '@/app/admin/actions';
import { wilayas } from '@/data/shiny/wilayas';

const inputClass =
  'mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700';

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const [defaultFee, deliveryFees] = await Promise.all([
    getDefaultDeliveryFeeDzd(),
    getDeliveryFees(),
  ]);

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-3xl font-medium">Settings</h1>
      <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
        Set a default delivery amount and a specific amount for each wilaya.
        The delivery amount is included in the total shown to customers.
      </p>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Delivery amounts saved.
        </p>
      ) : null}
      {query.error ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Could not save delivery amounts. Check the values.
        </p>
      ) : null}

      <form
        action={updateDeliveryFeeAction}
        className="mt-6 max-w-md border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
      >
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Default delivery amount (DA)
          <input
            name="deliveryFeeDzd"
            type="number"
            min={0}
            defaultValue={defaultFee}
            className={inputClass}
            required
          />
        </label>
        <p className="mt-2 text-xs leading-6 text-warm-500 dark:text-warm-400">
          Used for wilayas without a specific amount and for the cart total
          before a wilaya is selected.
        </p>
        <button
          type="submit"
          className="mt-4 inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          Save default
        </button>
      </form>

      <form
        action={updateDeliveryFeesAction}
        className="mt-6 border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-medium">
            Delivery amount per wilaya (DA)
          </h2>
          <span className="text-xs uppercase tracking-[0.1em] text-warm-500 dark:text-warm-400">
            {wilayas.length} wilayas
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wilayas.map((wilaya) => (
            <label
              key={wilaya}
              className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300"
            >
              {wilaya}
              <input
                name={`deliveryFee:${wilaya}`}
                type="number"
                min={0}
                defaultValue={deliveryFees[wilaya]}
                className={inputClass}
                required
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          Save delivery amounts
        </button>
      </form>
    </div>
  );
}
