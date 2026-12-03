import Link from 'next/link';
import { ProductImportForm } from '@/components/admin/ProductImportForm';

export default function AdminProductImportPage() {
  return (
    <div className="max-w-6xl">
      <Link
        href="/admin/products"
        className="text-xs uppercase tracking-[0.1em] text-warm-500 underline underline-offset-4 dark:text-warm-400"
      >
        ← Products
      </Link>
      <h1 className="mt-3 font-display text-3xl font-medium">Import products</h1>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-warm-600 dark:text-warm-300">
        Import many products from a CSV or Excel file. Preview every row before
        confirming. Required columns are product name, price and stock.
      </p>

      <div className="mt-6">
        <ProductImportForm />
      </div>
    </div>
  );
}
