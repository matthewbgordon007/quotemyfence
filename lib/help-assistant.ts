import { answerFromKnowledge } from './help-knowledge';

export type HelpPriceField = 'per_ft' | 'single_gate' | 'double_gate' | 'removal' | 'minimum';

export type HelpAction =
  | { kind: 'navigate'; href: string; say: string }
  | { kind: 'answer'; say: string }
  | { kind: 'price'; styleQuery: string; amount: number; field: HelpPriceField; say: string };

type PageGuide = {
  phrases: string[];
  href: string;
  title: string;
  how: string;
};

const PAGES: PageGuide[] = [
  {
    phrases: ['quote letter', 'quote wording', 'quote text', 'quote template'],
    href: '/dashboard/quote-template',
    title: 'Quote letter',
    how: 'Quote letter is where the customer letter is written. The calculator fills in the prices.',
  },
  {
    phrases: ['material calculator', 'materials', 'material list', 'takeoff'],
    href: '/dashboard/material-requests',
    title: 'Requests',
    how: 'QuoteMyFence does not count posts and screws. Send the job to the supplier. They paste the list from their own sheet, and it shows up under Requests.',
  },
  {
    phrases: ['material request', 'contractor quote', 'contractor quotes', 'supplier request'],
    href: '/dashboard/supplier/contractor-quotes',
    title: 'Contractor quotes',
    how: 'Layouts are drawings a contractor sent. Open a row, paste the list from your own sheet, and mark it quoted. Jobs from your public supply link are under Supply leads.',
  },
  {
    phrases: ['supplier home', 'supplier dashboard'],
    href: '/dashboard/supplier',
    title: 'Supplier home',
    how: 'Supplier home is the link you send contractors. They pick a product, feet, and gates. Those jobs show up under Supply leads. You price materials on your own sheet.',
  },
  {
    phrases: ['my request', 'requests'],
    href: '/dashboard/material-requests',
    title: 'Requests',
    how: 'Requests is where a contractor sees answers that came back from a supplier.',
  },
  {
    phrases: ['supplier', 'suppliers'],
    href: '/dashboard/suppliers',
    title: 'Suppliers',
    how: 'Suppliers is where you link a supplier company so you can send them a layout.',
  },
  {
    phrases: ['add product', 'add products', 'import', 'spreadsheet', 'catalog', 'products', 'product'],
    href: '/dashboard/products',
    title: 'Products',
    how: 'Products holds fence types, styles, and colours. Prices live on the style. Add a whole catalog from a spreadsheet or a website link, or open a style and choose Set pricing.',
  },
  {
    phrases: ['lead', 'leads', 'customers', 'customer'],
    href: '/dashboard/customers',
    title: 'Leads',
    how: 'Leads is the list of quote submissions. Open a name and press Price and send. Sketch this job is on that same page when you need a picture.',
  },
  {
    phrases: ['draw', 'drawing', 'layout', 'sketch'],
    href: '/dashboard/customers',
    title: 'Sketch',
    how: 'There is no Draw tab. Open the lead and press Sketch this job when you need your own picture. The homeowner’s map is already on the lead.',
  },
  {
    phrases: ['billing', 'subscription', 'invoice'],
    href: '/dashboard/billing',
    title: 'Billing',
    how: 'Billing is where the company subscription is managed.',
  },
  {
    phrases: ['settings', 'setting', 'company', 'logo'],
    href: '/dashboard/settings',
    title: 'Settings',
    how: 'Settings holds the company name, logo, colours, and the public quote link.',
  },
  {
    phrases: ['team', 'users', 'user', 'staff'],
    href: '/dashboard/sales-team',
    title: 'Team',
    how: 'Team is where you add people who should see leads.',
  },
  {
    phrases: ['quote page', 'quote calculator', 'calculator', 'quote'],
    href: '/dashboard/calculator',
    title: 'Quote',
    how: 'Quote is the calculator. Enter the fence, or open a lead and choose Export to Quote Calculator so the name and address come with you.',
  },
  {
    phrases: ['home', 'overview', 'dashboard'],
    href: '/dashboard',
    title: 'Overview',
    how: 'Overview is the front page of the workspace.',
  },
];

function money(value: string): number | null {
  const n = Number(value.replace(/,/g, ''));
  if (!Number.isFinite(n) || n < 0 || n > 100000) return null;
  return Math.round(n * 100) / 100;
}

function fieldFrom(text: string): HelpPriceField {
  if (/single\s*gate/.test(text)) return 'single_gate';
  if (/double\s*gate/.test(text)) return 'double_gate';
  if (/removal|tear\s*out/.test(text)) return 'removal';
  if (/minimum/.test(text)) return 'minimum';
  return 'per_ft';
}

function fieldLabel(field: HelpPriceField): string {
  if (field === 'single_gate') return 'single gate';
  if (field === 'double_gate') return 'double gate';
  if (field === 'removal') return 'removal per foot';
  if (field === 'minimum') return 'minimum job';
  return 'price per foot';
}

export function parseHelpRequest(raw: string, options?: { accountType?: string | null }): HelpAction {
  const text = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!text) {
    return {
      kind: 'answer',
      say: 'Ask how to open a page, or tell me a price to change. For example: “Open my leads” or “Change the price of Privacy to 45”.',
    };
  }

  const price = text.match(
    /(?:change|set|update|make)\s+(?:the\s+)?(?:price|rate|cost|single gate|double gate|removal|minimum)?\s*(?:of|for|on)\s+(.+?)\s+(?:to|at)\s+\$?\s*(\d[\d,]*(?:\.\d{1,2})?)/
  );
  if (price) {
    const amount = money(price[2]);
    const styleQuery = price[1].replace(/^(the|a|an)\s+/, '').trim();
    const field = fieldFrom(text);
    if (amount == null || styleQuery.length < 2) {
      return { kind: 'answer', say: 'Tell me the style and the new amount. For example: “Change the price of Privacy to 45”.' };
    }
    return {
      kind: 'price',
      styleQuery,
      amount,
      field,
      say: `I’ll set the ${fieldLabel(field)} on “${styleQuery}” to $${amount.toFixed(2)}.`,
    };
  }

  const wantsPage = /\b(open|go to|take me|show me|where is|where are|where do i|how do i get|how do i open|how do i find|how do i see)\b/.test(text);
  const supplier = options?.accountType === 'supplier';
  const guides = supplier
    ? PAGES
    : PAGES.filter((page) => page.href !== '/dashboard/supplier' && page.href !== '/dashboard/supplier/contractor-quotes');

  const topic = answerFromKnowledge(text);
  const wanted = guides
    .map((page) => ({ page, phrase: page.phrases.find((phrase) => text.includes(phrase)) || '' }))
    .filter((hit) => hit.phrase)
    .sort((a, b) => b.phrase.length - a.phrase.length)[0];

  if (wantsPage && wanted) {
    return {
      kind: 'navigate',
      href: wanted.page.href,
      say: `${topic?.say || wanted.page.how} Opening ${wanted.page.title}.`,
    };
  }

  if (topic) {
    if (wantsPage && topic.href) {
      return { kind: 'navigate', href: topic.href, say: `${topic.say} Opening it now.` };
    }
    return { kind: 'answer', say: topic.say };
  }

  if (wanted) {
    return { kind: 'answer', say: wanted.page.how };
  }

  return {
    kind: 'answer',
    say: 'Ask about leads, the customer quote page, drawings, prices, products, emails, suppliers, materials, tax, gates, billing, or the quote letter. You can also say “Open leads” or “Change the price of Privacy to 45”.',
  };
}

export type HelpStyle = { id: string; style_name: string; fence_type_id: string };
export type HelpType = { id: string; name: string };

export function matchHelpStyles(query: string, styles: HelpStyle[], types: HelpType[]): HelpStyle[] {
  const q = query.toLowerCase().replace(/[^a-z0-9.' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const typeName = (id: string) => types.find((type) => type.id === id)?.name?.toLowerCase() || '';
  const scored = styles
    .map((style) => {
      const name = style.style_name.toLowerCase().trim();
      const type = typeName(style.fence_type_id);
      const both = `${type} ${name}`.trim();
      let score = 0;
      if (name === q || both === q) score = 100;
      else if (both.includes(q) || (q.includes(name) && name.length > 2)) score = 80;
      else if (name.includes(q)) score = 60;
      else {
        const words = q.split(' ').filter((word) => word.length > 2);
        const hits = words.filter((word) => both.includes(word)).length;
        if (hits > 0) score = 20 + hits * 10;
      }
      return { style, score };
    })
    .filter((row) => row.score >= 40)
    .sort((a, b) => b.score - a.score);
  if (scored.length === 0) return [];
  const top = scored[0].score;
  return scored.filter((row) => row.score === top).map((row) => row.style);
}
