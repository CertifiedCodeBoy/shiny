'use client';

import { useActionState } from 'react';
import {
  confirmImportAction,
  previewImportAction,
  type ImportConfirmState,
  type ImportPreviewState,
} from '@/app/admin/(protected)/products/import/actions';

const previewInitial: ImportPreviewState = {};
const confirmInitial: ImportConfirmState = {};

const statusStyles: Record<string, string> = {
  new: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  update: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  error: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
};

export function ProductImportForm() {
  const [preview, previewAction, previewPending] = useActionState(
    previewImportAction,
    previewInitial,
  );
  const [result, confirmAction, confirmPending] = useActionState(
    confirmImportAction,
    confirmInitial,
  );

  return (
    <div className="space-y-8">
      <section className="border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900">
        <h2 className="font-display text-2xl font-medium">Upload file</h2>
        <p className="mt-2 text-sm leading-7 text-warm-600 dark:text-warm-300">
          Use the template columns exactly. Image filenames become
          <code className="mx-1 bg-warm-100 px-1 dark:bg-warm-800">
            /images/shiny/filename
          </code>
          paths. Full URLs and paths beginning with / are also accepted.
        </p>
        <form action={previewAction} className="mt-4 flex flex-wrap items-end gap-3">
          <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
            CSV or Excel file
            <input
              type="file"
              name="file"
              accept=".csv,.xlsx,.xls"
              required
              className="mt-1 block text-sm normal-case tracking-normal"
            />
          </label>
          <button
            type="submit"
            disabled={previewPending}
            className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {previewPending ? 'Reading…' : 'Preview import'}
          </button>
          <a
            href="/templates/product-import.csv"
            className="inline-flex h-10 items-center border border-warm-300 px-4 text-xs uppercase tracking-[0.12em] text-warm-700 hover:border-warm-700 dark:border-warm-700 dark:text-warm-200 dark:hover:border-warm-400"
          >
            Download template
          </a>
        </form>
        {preview.error ? (
          <p className="mt-4 border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
            {preview.error}
          </p>
        ) : null}
      </section>

      {preview.rows && preview.summary ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium">Preview</h2>
            <p className="text-sm text-warm-600 dark:text-warm-300">
              {preview.summary.total} rows · {preview.summary.valid} valid ·{' '}
              {preview.summary.invalid} invalid · {preview.summary.updates}{' '}
              existing SKUs
            </p>
          </div>

          <div className="overflow-x-auto border border-warm-200 dark:border-warm-800">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-warm-50 text-[0.625rem] uppercase tracking-[0.1em] text-warm-500 dark:bg-warm-900 dark:text-warm-400">
                <tr>
                  <th className="px-3 py-2">Row</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Price</th>
                  <th className="px-3 py-2">Stock</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">SKU</th>
                  <th className="px-3 py-2">Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-200 dark:divide-warm-800">
                {preview.rows.map((row) => (
                  <tr key={row.rowNumber}>
                    <td className="px-3 py-2">{row.rowNumber}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex px-2 py-0.5 text-[0.625rem] uppercase tracking-[0.1em] ${statusStyles[row.status]}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">{row.name || '—'}</td>
                    <td className="px-3 py-2">{row.priceDzd ?? '—'}</td>
                    <td className="px-3 py-2">{row.stockQuantity ?? '—'}</td>
                    <td className="px-3 py-2">
                      {[row.category, row.subcategory].filter(Boolean).join(' / ') ||
                        '—'}
                    </td>
                    <td className="px-3 py-2">{row.resolvedSku}</td>
                    <td className="px-3 py-2 text-xs text-red-700 dark:text-red-300">
                      {row.errors.join(' ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            action={confirmAction}
            className="space-y-4 border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900"
          >
            <input
              type="hidden"
              name="rows"
              value={JSON.stringify(preview.rawRows ?? [])}
            />
            <h2 className="font-display text-2xl font-medium">
              Confirm import
            </h2>
            <div className="flex flex-wrap items-center gap-5">
              <label className="block text-xs uppercase tracking-[0.1em] text-warm-600 dark:text-warm-300">
                Save as
                <select
                  name="status"
                  defaultValue="draft"
                  className="mt-1 block h-10 border border-warm-300 bg-transparent px-2 text-sm dark:border-warm-700"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Published</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-warm-700 dark:text-warm-300">
                <input type="checkbox" name="overwrite" />
                Update existing products with matching SKUs
              </label>
            </div>
            <p className="text-xs leading-6 text-warm-500 dark:text-warm-400">
              Invalid rows are never imported silently. Existing SKUs are only
              updated when the checkbox above is enabled.
            </p>
            <button
              type="submit"
              disabled={confirmPending || preview.summary.valid === 0}
              className="inline-flex h-10 items-center bg-primary-500 px-5 text-xs uppercase tracking-[0.12em] text-white hover:bg-primary-600 disabled:opacity-60"
            >
              {confirmPending ? 'Importing…' : 'Confirm import'}
            </button>
          </form>
        </section>
      ) : null}

      {result.error ? (
        <p className="border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-700 dark:bg-primary-950/50 dark:text-primary-100">
          {result.error}
        </p>
      ) : null}

      {typeof result.imported === 'number' ? (
        <section className="border border-warm-200 bg-warm-50 p-5 dark:border-warm-800 dark:bg-warm-900">
          <h2 className="font-display text-2xl font-medium">Import result</h2>
          <p className="mt-2 text-sm text-warm-600 dark:text-warm-300">
            {result.imported} created · {result.updated} updated ·{' '}
            {result.skipped} skipped.
          </p>
          {result.errors && result.errors.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm text-red-700 dark:text-red-300">
              {result.errors.map((error) => (
                <li key={`${error.rowNumber}-${error.message}`}>
                  Row {error.rowNumber}: {error.message}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
