export type ContractorPathId = 'products' | 'letter' | 'leads' | 'quote' | 'draw' | 'materials' | 'settings' | 'suppliers';

export type ContractorPathStep = {
  id: ContractorPathId;
  step: number;
  title: string;
  body: string;
  href: string;
};

/** The order a contractor should learn on a first demo. Side tools are not in this list. */
export const CONTRACTOR_PATH: ContractorPathStep[] = [
  {
    id: 'products',
    step: 1,
    title: 'Add what you sell',
    body: 'Fence types, styles, and the price per foot.',
    href: '/dashboard/products',
  },
  {
    id: 'letter',
    step: 2,
    title: 'Use your quote wording',
    body: 'Upload a quote you already send. Names and prices fill in on each job.',
    href: '/dashboard/quote-template',
  },
  {
    id: 'leads',
    step: 3,
    title: 'Open the lead',
    body: 'Homeowners who finish your quote page show up here.',
    href: '/dashboard/customers',
  },
  {
    id: 'quote',
    step: 4,
    title: 'Send the price',
    body: 'The letter fills in. Save and email from this page. The customer can accept it.',
    href: '/dashboard/calculator',
  },
];

export const CONTRACTOR_PAGE_TIP: Record<
  ContractorPathId,
  { kicker: string; here: string; nextHref: string; nextLabel: string }
> = {
  products: {
    kicker: 'Step 1 of 4',
    here: 'Put your fences and prices here first. The quote calculator uses this list.',
    nextHref: '/dashboard/quote-template',
    nextLabel: 'Next: your quote letter',
  },
  letter: {
    kicker: 'Step 2 of 4',
    here: 'Paste or upload the quote you already send. Check the example, then save.',
    nextHref: '/dashboard/customers',
    nextLabel: 'Next: leads',
  },
  leads: {
    kicker: 'Step 3 of 4',
    here: 'Open a person and press Price and send. New leads land here from your public page.',
    nextHref: '/dashboard/calculator',
    nextLabel: 'Next: price a job',
  },
  quote: {
    kicker: 'Step 4 of 4',
    here: 'Pick the fence and the feet. Gate openings are not billed by the foot. Save and email from this page.',
    nextHref: '/dashboard/customers',
    nextLabel: 'Back to leads',
  },
  draw: {
    kicker: 'Side tool',
    here: 'Sketch a yard when you need a picture. The price is still sent from the quote calculator.',
    nextHref: '/dashboard/calculator',
    nextLabel: 'Go to the quote',
  },
  materials: {
    kicker: 'After the quote',
    here: 'Material lists come back from the supplier. Send the job from the lead, then read the answer under Requests.',
    nextHref: '/dashboard/calculator',
    nextLabel: 'Back to the quote',
  },
  settings: {
    kicker: 'Company setup',
    here: 'Name, logo, colours, and the deposit percent. The quote letter uses the company name.',
    nextHref: '/dashboard/quote-template',
    nextLabel: 'Open the quote letter',
  },
  suppliers: {
    kicker: 'When you need materials',
    here: 'Link the supplier you buy from. Pricing a customer still starts from Leads.',
    nextHref: '/dashboard/customers',
    nextLabel: 'Back to leads',
  },
};
