export type HelpTopic = {
  words: string[];
  say: string;
  href?: string;
};

/** Plain-language answers for the in-app helper. No outside AI service. */
export const HELP_TOPICS: HelpTopic[] = [
  {
    words: ['email', 'emails', 'sent', 'notification', 'inbox', 'customer email', 'didn'],
    say: 'A finished quote on the public page emails the company and the customer. The company copy goes to whoever is set to receive leads, otherwise the quote notification address, otherwise the company email. A practice quote opened with demo=1 does not email anyone. From a lead that already has a saved quote, use Email customer. If a message never arrives, check spam and Settings for the notification address.',
  },
  {
    words: ['demo', 'practice', 'sample'],
    say: 'The public demo is the Gordon Landscaping quote page with ?demo=1. It walks through the same steps, and it is marked as a practice quote so it does not email the company or the customer. A normal link, without demo=1, is a real quote and does email both sides.',
  },
  {
    words: ['range', 'low', 'high', 'percent', 'band', 'plus minus'],
    say: 'Customers see a low-to-high range on the instant quote. The width is set at the top of Products, from 0 to 50. The finished price sits on the lower side of that band, and the two ends are not a perfect split, so the quote they get later feels like the better number. At 0 the two numbers match.',
  },
  {
    words: ['deposit', 'down payment'],
    say: 'The deposit percent is in Settings. The quote calculator uses it to show the deposit line, and the quote letter can include it with the deposit field.',
  },
  {
    words: ['tax', 'hst', 'gst'],
    say: 'Tax is a switch on the quote calculator, with a rate. Turn it off for a quote that should not add tax. The letter can include the tax line.',
  },
  {
    words: ['double gate', 'drive gate'],
    say: 'A double gate is one gate on a single fence line, not two singles. Set its price on the style. If a spreadsheet has a single gate and no double, the double is filled as two times the single, minus $100.',
  },
  {
    words: ['single gate', 'walk gate', 'gate'],
    say: 'Gates are counted on the quote calculator and can be placed on a drawn line. Set the single and double prices on the style in Products. On a lead, the drawing shows where the gate sits.',
  },
  {
    words: ['removal', 'tear', 'take down', 'existing fence'],
    say: 'Removal is a per-foot price on the style. On the quote calculator, turn removal on and choose which lines include it. If the homeowner said the old fence comes out, those lines start selected.',
  },
  {
    words: ['shared', 'neighbour', 'neighbor', '50'],
    say: 'A line can be marked shared on the quote calculator. Shared footage is billed at half. Use that when the fence is on a property line and the neighbour pays half.',
  },
  {
    words: ['length band', 'install length', 'footage band', 'tier'],
    say: 'A style can have one flat price, or different prices by total footage. On the style, open Set pricing and use By install length. Those bands override the flat per-foot price when the job falls in a range.',
  },
  {
    words: ['hide', 'hidden', 'audience', 'homeowner only', 'contractor only'],
    say: 'Each style has an audience: everyone, contractors only, or homeowners only. Hidden takes it off the customer quote page. Contractors still see it in the catalog.',
  },
  {
    words: ['import', 'spreadsheet', 'excel', 'csv', 'website', 'catalog', 'upload', 'brochure'],
    say: 'On Products, open Add a whole catalog. Upload a CSV or Excel file, or paste a public product page. Check the list, then Add selected products. A sheet of names and prices is enough. Height defaults to 6 ft and colour to Standard. Nothing is saved until you confirm. Brochure photos are not used, so there is no outside charge.',
    href: '/dashboard/products',
  },
  {
    words: ['product', 'products', 'style', 'colour', 'color', 'fence type', 'catalog'],
    say: 'Products are organized as type, then style, then colour. The price lives on the style, so every colour under that style shares it. Add one type with Add fence type, or bring a whole list in from a spreadsheet or a website link.',
    href: '/dashboard/products',
  },
  {
    words: ['price', 'prices', 'pricing', 'per foot', 'per ft', 'rate'],
    say: 'Open Products, open the style, and choose Set pricing. That sets per foot, gates, removal, and the minimum job. You can also tell me “Change the price of Privacy to 45” and I will update that style when only one style matches. If two styles share the name, include the type, such as “Vinyl Privacy”.',
    href: '/dashboard/products',
  },
  {
    words: ['quote letter', 'wording', 'template', 'letter', 'upload quote', 'pdf quote', 'word quote'],
    say: 'Quote letter is the wording the customer sees. Paste a quote you already send, or upload the PDF or Word file. Your sentences stay. The name, address, footage, and prices become fields that fill in on each job. Check the example on the right, then press Save. Add a field only if the upload missed one. A different letter for one fence type is optional, tucked under the letter.',
    href: '/dashboard/quote-template',
  },
  {
    words: ['lead', 'leads', 'customer list', 'pipeline', 'follow'],
    say: 'Leads are quote submissions and jobs you add. Filter by needs follow-up, contacted, quoted, won, or lost. Open a person and press Price and send. The overview lists quoted leads that have been quiet for a few days under Call them. A customer who accepts the emailed quote is marked won. Opening a lead clears the “new” mark.',
    href: '/dashboard/customers',
  },
  {
    words: ['quote', 'calculator', 'estimate', 'price a job'],
    say: 'Quote is the calculator. Pick the type, style, and colour, enter each side in feet, add gates, removal, and tax, then press Save and email. A lead that never picked a fence waits for you to choose one. Gate openings, 4 ft for a single and 8 ft for a double, are not billed by the foot. Metres and the material list sit under More.',
    href: '/dashboard/calculator',
  },
  {
    words: ['draw', 'drawing', 'sketch', 'map', 'layout'],
    say: 'There is no Draw tab. The homeowner’s map is already on the lead. When you need your own sketch, open the lead and press Sketch this job.',
    href: '/dashboard/customers',
  },
  {
    words: ['material', 'takeoff', 'bom', 'rail', 'post', 'order list'],
    say: 'QuoteMyFence does not count posts, rails, or screws. Each supplier uses their own sheet. Send the job from the lead, then the supplier pastes their list on the request and marks it quoted. The answer shows under Requests, including a PDF if they attached one.',
    href: '/dashboard/material-requests',
  },
  {
    words: ['supplier', 'suppliers', 'linked', 'material request', 'contractor quote'],
    say: 'A supplier shares a supply link. A contractor picks a product, types the feet and gates, and leaves their contact info. That job shows up under Supply leads. The supplier prices materials on their own sheet. A drawing sent from a linked contractor still lands under Layouts, where the supplier pastes their list.',
    href: '/dashboard/supplier/contractor-quotes',
  },
  {
    words: ['public', 'share', 'customer page', 'homeowner', 'link', 'qr'],
    say: 'The public quote page is the link you give customers. Find it in Settings and on Overview as Share quote page. The customer enters their details, the address, draws the fence, picks a style, and sends it. You get a lead. The address looks like /estimate/your-company/contact.',
    href: '/dashboard/settings',
  },
  {
    words: ['homeowner', 'customer flow', 'send a quote', 'steps', 'their quote', 'customer sends'],
    say: 'A customer goes through six steps: their details, the address, drawing the fence, choosing a style, reviewing, and sent. On a real page both of you get an email. They see a price range, not your private cost.',
  },
  {
    words: ['setting', 'settings', 'logo', 'colour', 'color', 'company name', 'brand'],
    say: 'Settings is the company profile: name, logo, brand colour, phone, the public quote link, and the deposit percent. The quote letter can show the company name with the brand field.',
    href: '/dashboard/settings',
  },
  {
    words: ['billing', 'subscription', 'trial', 'invoice', 'pay', 'plan'],
    say: 'Billing is the company subscription. An unpaid contractor can still draw, use suppliers, and see requests. The rest of the workspace opens once billing is active. Supplier accounts are not charged as contractors.',
    href: '/dashboard/billing',
  },
  {
    words: ['password', 'forgot', 'reset', 'sign in', 'log in', 'login'],
    say: 'Everyone signs in on the same login page. Forgot password emails a reset link. A password cannot be looked up, because it is never stored in a readable form. Users is the list of people who can sign in. Team is who should receive new leads.',
  },
  {
    words: ['team', 'user', 'users', 'staff', 'invite', 'salesperson'],
    say: 'Team is for people who should receive leads. Users is the company login list. Everyone signs in at the same login page.',
    href: '/dashboard/sales-team',
  },
  {
    words: ['pdf', 'print', 'download'],
    say: 'A saved quote can be opened as a PDF from the lead. Email customer sends that quote. The map on the PDF uses the fence they drew.',
  },
  {
    words: ['note', 'notes', 'status', 'won', 'lost', 'contacted'],
    say: 'On a lead, the status is needs follow-up, contacted, quoted, won, or lost. Notes on that page stay with the lead and save as you type. You can group leads into a neighbourhood project so they share a default product.',
  },
  {
    words: ['search', 'find a product', 'filter'],
    say: 'Products has a search box for types, styles, and colours. Leads can be searched and sorted by name, address, date, or quote value. Contractor quotes can be searched by company, address, or product.',
  },
  {
    words: ['minimum', 'min job', 'small job'],
    say: 'Minimum job is a price on the style. If the measured fence comes out below that amount, the quote uses the minimum instead.',
  },
  {
    words: ['overview', 'dashboard', 'home', 'start'],
    say: 'Overview is the front of the workspace. From there you share the public quote page, open leads, and go to the quote to email a price. The left menu is Leads, Quote, Products, Quote letter, Requests, and Suppliers.',
    href: '/dashboard',
  },
  {
    words: ['help', 'what can you', 'what do you'],
    say: 'Ask anything about quoting, leads, drawings, products, prices, emails, suppliers, materials, billing, or the customer page. If you want a page opened, say “Open leads” or “Where is the quote letter?”. To change a price, say “Change the price of Privacy to 45”.',
  },
];

const STOP = new Set([
  'how', 'do', 'i', 'the', 'a', 'an', 'to', 'my', 'me', 'is', 'of', 'for', 'what', 'why', 'when',
  'can', 'you', 'get', 'see', 'on', 'in', 'it', 'this', 'that', 'with', 'from', 'does', 'did',
  'just', 'are', 'we', 'our', 'and', 'or', 'if', 'be', 'was', 'were', 'not', 'please', 'want',
  'need', 'about', 'into', 'your', 'there', 'where', 'which', 'who', 'whom', 'them', 'their',
]);

export function answerFromKnowledge(text: string): HelpTopic | null {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9$% ]+/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
  if (tokens.length === 0) return null;
  let best: { topic: HelpTopic; score: number } | null = null;
  for (const topic of HELP_TOPICS) {
    let score = 0;
    for (const word of topic.words) {
      if (text.includes(word)) score += word.includes(' ') ? 4 : 2;
    }
    for (const token of tokens) {
      if (topic.words.some((word) => word === token || word.includes(token))) score += 1;
    }
    if (!best || score > best.score) best = { topic, score };
  }
  if (!best || best.score < 3) return null;
  return best.topic;
}
