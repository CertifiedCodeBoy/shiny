import { getDeliveryFeeDzd } from '@/lib/pricing';
import { updateDeliveryFeeAction } from '@/app/admin/actions';

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const deliveryFee = await getDeliveryFeeDzd();

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-3xl font-medium">Settings</h1>
      <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
        The delivery amount is included in the single all-inclusive total shown
        to customers.
      </p>

      {query.saved ? (
        <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          Delivery amount saved.
        </p>
      ) : null}

      <form
        action={updateDeliveryFeeAction}
        className="mt-6 border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
      >
        <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
          Delivery amount (DA)
          <input
            name="deliveryFeeDzd"
            type="number"
            min={0}
            defaultValue={deliveryFee}
            className="mt-1 h-10 w-full border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700"
            required
          />
        </label>
        <button
          type="submit"
          className="mt-4 inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600"
        >
          Save
        </button>
      </form>
    </div>
  );
}
