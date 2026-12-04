import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createServiceRoleClient } from '@/lib/supabase-service-role';
import { loadSupplyCompany, loadSupplyProducts, supplyProductTitle } from '@/lib/supply-catalog';
import { SITE_URL } from '@/lib/seo';

function clean(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (clean(body.website, 200)) {
      return NextResponse.json({ ok: true });
    }

    const slug = clean(body.slug, 80).toLowerCase();
    const colourId = clean(body.colour_option_id, 80);
    const contactName = clean(body.contact_name, 120);
    const companyName = clean(body.company_name, 160);
    const email = clean(body.email, 180).toLowerCase();
    const phone = clean(body.phone, 40);
    const jobAddress = clean(body.job_address, 240);
    const notes = clean(body.notes, 2000);
    const linearFt = Number(body.linear_ft);
    const singleGates = Math.floor(Number(body.single_gate_qty) || 0);
    const doubleGates = Math.floor(Number(body.double_gate_qty) || 0);

    if (!slug || !colourId) {
      return NextResponse.json({ error: 'Pick a product first.' }, { status: 400 });
    }
    if (!Number.isFinite(linearFt) || linearFt <= 0 || linearFt > 20000) {
      return NextResponse.json({ error: 'Enter the linear feet for this job.' }, { status: 400 });
    }
    if (singleGates < 0 || doubleGates < 0 || singleGates > 40 || doubleGates > 40) {
      return NextResponse.json({ error: 'Check the gate counts.' }, { status: 400 });
    }
    if (!contactName || !isEmail(email)) {
      return NextResponse.json({ error: 'Name and a real email are required.' }, { status: 400 });
    }

    const company = await loadSupplyCompany(slug);
    if (!company) return NextResponse.json({ error: 'This supplier is not available.' }, { status: 404 });
    const products = await loadSupplyProducts(company.id);
    const product = products.find((row) => row.id === colourId);
    if (!product) return NextResponse.json({ error: 'That product is no longer in the catalog.' }, { status: 400 });

    const admin = createServiceRoleClient();
    const { data: lead, error } = await admin
      .from('supply_leads')
      .insert({
        supplier_contractor_id: company.id,
        contact_name: contactName,
        company_name: companyName || null,
        email,
        phone: phone || null,
        job_address: jobAddress || null,
        fence_type_name: product.typeName,
        fence_style_name: product.styleName,
        colour_name: product.colourName,
        colour_option_id: product.id,
        linear_ft: Math.round(linearFt * 100) / 100,
        single_gate_qty: singleGates,
        double_gate_qty: doubleGates,
        notes: notes || null,
        status: 'new',
      })
      .select('id')
      .single();

    if (error || !lead) {
      console.error('supply lead insert', error);
      return NextResponse.json({ error: 'Could not send that job. Try again in a moment.' }, { status: 500 });
    }

    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
    const local = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    if (!local && process.env.RESEND_API_KEY) {
      const title = supplyProductTitle(product);
      const feet = Math.round(linearFt * 100) / 100;
      const gateBits = [
        singleGates ? `${singleGates} single` : null,
        doubleGates ? `${doubleGates} double` : null,
      ].filter(Boolean);
      const summary = `${feet} ft of ${title}${gateBits.length ? ` · ${gateBits.join(', ')} gate${singleGates + doubleGates === 1 ? '' : 's'}` : ''}`;
      const leadUrl = `${SITE_URL.replace(/\/$/, '')}/dashboard/supplier/supply-leads/${lead.id}`;
      const to = company.quoteNotificationEmail || company.email;
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = process.env.EMAIL_FROM || 'quotes@quotemyfence.com';
      await Promise.all([
        to
          ? resend.emails.send({
              from,
              to,
              subject: `Supply lead — ${feet} ft ${product.colourName} ${product.typeName}`,
              text: [
                `${contactName}${companyName ? ` (${companyName})` : ''} asked for a supply quote.`,
                '',
                summary,
                jobAddress ? `Job: ${jobAddress}` : '',
                `Email: ${email}`,
                phone ? `Phone: ${phone}` : '',
                notes ? `Note: ${notes}` : '',
                '',
                `Open it: ${leadUrl}`,
                '',
                'Price the materials on your own sheet, then call them back.',
              ]
                .filter(Boolean)
                .join('\n'),
            })
          : Promise.resolve(null),
        resend.emails.send({
          from,
          to: email,
          replyTo: company.email,
          subject: `${company.companyName} got your supply request`,
          text: [
            `Hi ${contactName},`,
            '',
            `${company.companyName} has your request: ${summary}.`,
            'They will price the materials and get back to you. This is not an installed fence quote.',
            '',
            company.phone ? `Their phone: ${company.phone}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        }),
      ]).catch((err) => {
        console.error('supply lead email', err);
      });
    }

    return NextResponse.json({ ok: true, id: lead.id });
  } catch (e) {
    console.error('supply lead', e);
    return NextResponse.json({ error: 'Could not send that job.' }, { status: 500 });
  }
}
