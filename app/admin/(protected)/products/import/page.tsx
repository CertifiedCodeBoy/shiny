import { redirect } from 'next/navigation';

// CSV import wrote directly to Prisma and cannot attach R2 photos. Use the
// bucket-backed Add Product form until the import pipeline is converted.
export default function AdminProductImportPage() {
  redirect('/admin/products/new');
}
