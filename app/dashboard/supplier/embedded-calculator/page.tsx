import { redirect } from 'next/navigation';

/** Old material-calculator links land on the request, where the supplier pastes their own list. */
export default function SupplierEmbeddedCalculatorRedirectPage({
  searchParams,
}: {
  searchParams: { materialRequest?: string | string[] };
}) {
  const raw = searchParams.materialRequest;
  const id = Array.isArray(raw) ? raw[0] : raw;
  if (id && String(id).trim()) {
    redirect(`/dashboard/supplier/contractor-quotes/${encodeURIComponent(String(id).trim())}`);
  }
  redirect('/dashboard/supplier/contractor-quotes');
}
