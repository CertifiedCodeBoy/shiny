export type AllocatableVariant = {
  id: string;
  stock: number;
};

export type BundleAllocationItem = {
  id: string;
  quantity: number;
  variants: AllocatableVariant[];
};

export function getBundleAvailability(
  bundleStock: number,
  items: BundleAllocationItem[],
): number {
  if (items.length === 0) {
    return 0;
  }

  const ownStock = Math.max(0, Math.floor(bundleStock));

  return items.reduce((available, item) => {
    const componentStock = item.variants.reduce(
      (total, variant) => total + Math.max(0, variant.stock),
      0,
    );
    const quantity = Math.max(1, Math.floor(item.quantity));
    return Math.min(available, Math.floor(componentStock / quantity));
  }, ownStock);
}

export function planBundleAllocation(
  items: BundleAllocationItem[],
  multiplier: number,
): { variantId: string; quantity: number }[] {
  const allocations: { variantId: string; quantity: number }[] = [];

  for (const item of items) {
    let remaining = Math.max(1, Math.floor(item.quantity)) * multiplier;
    const variants = [...item.variants].sort(
      (a, b) => b.stock - a.stock || a.id.localeCompare(b.id),
    );

    for (const variant of variants) {
      if (remaining === 0) {
        break;
      }
      const quantity = Math.min(remaining, Math.max(0, variant.stock));
      if (quantity > 0) {
        allocations.push({ variantId: variant.id, quantity });
        remaining -= quantity;
      }
    }

    if (remaining > 0) {
      throw new Error('INSUFFICIENT_STOCK');
    }
  }

  return allocations;
}
