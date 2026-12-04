import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getActiveContractorUser } from '@/lib/contractor-auth-helpers';
import { quoteTextToTemplate } from '@/lib/quote-letter-import';
import { textFromQuoteUpload } from '@/lib/quote-file-text';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const user = await getActiveContractorUser(supabase);
    if (!user) return NextResponse.json({ error: 'Sign in to import a quote letter.' }, { status: 401 });

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Choose a PDF, Word, or text file.' }, { status: 400 });
    }
    const text = await textFromQuoteUpload(file);
    if (!text.trim()) {
      return NextResponse.json({ error: 'That file had no letter text. Paste the quote instead.' }, { status: 400 });
    }
    const result = quoteTextToTemplate(text);
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not read that file.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
