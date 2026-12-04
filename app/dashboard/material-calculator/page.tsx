import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/** The built-in parts calculator is gone. Lists come from the supplier's own sheet. */
export default async function MaterialCalculatorRetiredPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: userRow } = await supabase
    .from('users')
    .select('contractor_id')
    .eq('auth_id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (userRow?.contractor_id) {
    const { data: contractor } = await supabase
      .from('contractors')
      .select('account_type')
      .eq('id', userRow.contractor_id)
      .maybeSingle();
    if (contractor?.account_type === 'supplier') {
      redirect('/dashboard/supplier/contractor-quotes');
    }
  }

  redirect('/dashboard/material-requests');
}
