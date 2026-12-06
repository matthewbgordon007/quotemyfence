export type SeoGuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type SeoGuide = {
  slug: string;
  title: string;
  description: string;
  date: string;
  group: 'software' | 'pricing' | 'city';
  sections: SeoGuideSection[];
  faqs: { question: string; answer: string }[];
  related: string[];
};

const DEMO = 'https://www.quotemyfence.ca/estimate/gordonlandscaping/contact?demo=1';

export const seoGuides: SeoGuide[] = [
  {
    slug: 'measure-a-fence-on-a-satellite-map',
    title: 'Measure a fence on a satellite map',
    description:
      'How a homeowner traces a fence on a satellite photo, what the footage is good for, and what still has to be checked on the property.',
    date: '2026-12-05',
    group: 'software',
    related: ['instant-fence-quote', 'fence-estimating-software', 'how-to-quote-a-fence-job'],
    faqs: [
      {
        question: 'Can you measure a fence from a satellite photo?',
        answer:
          'You can get a working length. The homeowner traces the run on a photo of their lot and the software reports the feet. Slope, the true property line, and anything hidden by trees still need a look on site before the price is locked.',
      },
      {
        question: 'Is a satellite measurement the final quote?',
        answer:
          'No. It is the length the price range is based on. The contractor confirms the line, the gates, and tear-out, then sends one number.',
      },
    ],
    sections: [
      {
        heading: 'The photo is already of their yard',
        paragraphs: [
          'A homeowner who calls and says “about a hundred feet” is guessing. The same person, looking at a satellite photo of their own lot, can trace the back line, the side yard, and the gate. That trace is a measurement you can price.',
          'QuoteMyFence puts that photo in the quote link. They draw. You receive the feet and the shape. You do not redraw it from a phone description.',
        ],
      },
      {
        heading: 'What the drawing is allowed to decide',
        paragraphs: [
          'It decides whether the job is worth a visit, and it gives the range its length. A 60-foot side yard and a 220-foot perimeter should not get the same afternoon.',
        ],
        bullets: [
          'Use it for the length and the number of turns you can see from above.',
          'Use it to see where the gates sit.',
          'Do not use it as the property survey.',
          'Do not use it to skip the slope. A photo from above flattens hills.',
        ],
      },
      {
        heading: 'Say that out loud in the follow-up',
        paragraphs: [
          'The text that gets the visit is specific. “You drew about 140 feet at 14 Maple. The range was the one on the screen. I need to confirm the line and then lock the number.” They already did the hard part. You are booking the check, not starting over.',
        ],
      },
    ],
  },
  {
    slug: 'instant-fence-quote',
    title: 'Instant fence quote',
    description:
      'What an instant fence quote should show a homeowner, and what the contractor still does after the range is on the screen.',
    date: '2026-12-05',
    group: 'software',
    related: ['measure-a-fence-on-a-satellite-map', 'how-to-quote-a-fence-job', 'fence-estimating-software'],
    faqs: [
      {
        question: 'What is an instant fence quote?',
        answer:
          'The homeowner enters an address, draws the fence, picks a style, and sees a price range from that contractor’s prices before anyone calls them. It is a range, not a locked contract.',
      },
      {
        question: 'Why is it a range?',
        answer:
          'The map does not know the property line, the slope, or whether the old fence comes out. The range tells them if the job is in the budget. The visit turns it into one number.',
      },
    ],
    sections: [
      {
        heading: 'A range they can see tonight',
        paragraphs: [
          'Most fence quotes start with a form and a wait. An instant quote starts with the yard. The homeowner does the drawing on their phone after dinner. The range uses the contractor’s price per foot, the height they picked, and the gates they added.',
          'They are not buying the fence on that screen. They are deciding whether to book this company. That is the point of showing the number before the callback.',
        ],
      },
      {
        heading: 'What the contractor still does',
        paragraphs: [
          'The office opens a lead that already has a name, a phone, a street, a length, and a style. The quote letter they already send is filled with that job. They call, walk the line, and replace the range with a price they will stand behind.',
          'QuoteMyFence is $199.99 CAD per month for that link and the dashboard. It does not build a material takeoff. Suppliers price materials on their own sheet.',
        ],
      },
      {
        heading: 'What a homeowner should expect',
        paragraphs: [
          'You will be asked for a phone number because a person is going to call. You will see your own prices only if you are on that company’s link, not a national average. If the range is far from what you hoped, that is useful too. It saves both of you a visit.',
        ],
      },
    ],
  },
  {
    slug: 'fence-lead-follow-up',
    title: 'Fence lead follow-up software',
    description:
      'A fence lead is worth more when the follow-up already has the address, the footage, and the range the homeowner saw.',
    date: '2026-12-05',
    group: 'software',
    related: ['instant-fence-quote', 'how-to-quote-a-fence-job', 'fence-estimating-software-toronto'],
    faqs: [
      {
        question: 'What should fence lead software store?',
        answer:
          'The name, phone, email, address, fence length, gates, style, the price range they saw, and the drawing. A name alone is a contact form, not a lead.',
      },
      {
        question: 'How fast should you follow up?',
        answer:
          'The same day. A homeowner who priced a fence at night is comparing companies in the morning. The first reply should mention their street and their footage.',
      },
    ],
    sections: [
      {
        heading: 'The lead is the job, not the inbox',
        paragraphs: [
          'Fence companies do not need another place to store names. They need the measurement attached to the name, so the person who calls is not asking “how big is the yard?” again.',
          'QuoteMyFence keeps that on the lead: who they are, where the fence is, how long they drew it, what they picked, and the range on the screen. New leads are marked until someone opens them.',
        ],
      },
      {
        heading: 'The follow-up writes itself from those fields',
        paragraphs: [
          'A useful text is short. Their name, the street, the feet, the range, and a question about which day you can confirm the line. The dashboard can copy that or open it in the phone’s messages. Call the people who finished the drawing first. Text the rest so Monday is not a blank list.',
          'Quoted leads that go quiet for a few days stay on the overview under a call list. The software does not nag them for you. It stops you forgetting the ones who already saw a price.',
        ],
      },
      {
        heading: 'Keep the powerful parts off the first screen',
        paragraphs: [
          'The homeowner never sees the quote letter, the catalog editor, or the supplier request. They see four things: name, address, drawing, price. The office uses the rest when the lead is real. That is how the product stays simple for the person pricing a fence and complete for the person selling one.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software',
    title: 'Fence estimating software for Canadian contractors',
    description:
      'What fence estimating software should do before you drive to the yard: a homeowner-drawn layout, your prices, and a lead with footage attached.',
    date: '2026-12-05',
    group: 'software',
    related: ['how-to-quote-a-fence-job', 'sales-tax-on-fence-quotes', 'fence-estimating-software-toronto'],
    faqs: [
      {
        question: 'What is fence estimating software?',
        answer:
          'It is the tool a fence company uses to turn a yard into a price. QuoteMyFence does that on the homeowner’s phone: they draw the fence on a satellite map, pick a style from your catalog, and see a range from your prices. You receive the name, phone, address, footage, gates, and drawing.',
      },
      {
        question: 'How much does QuoteMyFence cost?',
        answer:
          'The contractor plan is $199.99 CAD per month. That covers the branded quote link, your product and price setup, and the lead dashboard.',
      },
      {
        question: 'Does QuoteMyFence build a material list?',
        answer:
          'No. The public quote is a price range from your catalog. Suppliers price materials on their own sheet. The lead is the measured job, not a takeoff.',
      },
    ],
    sections: [
      {
        heading: 'The estimate has to exist before the site visit',
        paragraphs: [
          'A fence lead that is only a name forces a drive. A fence lead with an address, a drawn line, and a footage number tells you whether the job is a side-yard repair or a full perimeter before you put it on the board.',
          'Fence estimating software is worth paying for when it does that first step without your office redrawing the yard. The homeowner already has the satellite photo. They can trace the fence. Your prices turn that trace into a range they can react to.',
        ],
      },
      {
        heading: 'What QuoteMyFence does',
        paragraphs: [
          'You publish one link with your company name on it. The homeowner searches their address, draws the run, chooses height and style from the products you entered, and sees a low-to-high range in Canadian dollars. The dashboard stores the contact, the drawing, the length, the gates, and the range they saw.',
          `The same flow is on the public demo: ${DEMO}`,
        ],
        bullets: [
          'Your logo, your styles, your prices. The page is not a shared marketplace.',
          'Canadian addresses and footage in feet.',
          'A follow-up that can quote the street and the length, because both are already on the lead.',
          '$199.99 CAD per month for the contractor account.',
        ],
      },
      {
        heading: 'What it does not do',
        paragraphs: [
          'It does not count posts, bags of concrete, or pickets, and it does not pretend a national price book is your cost. Material takeoff tools are for the contractor who is already standing in the yard. QuoteMyFence is the page that decides whether that visit is worth making.',
          'If a homeowner needs a locked price, the range is the start. Slope, tear-out, and the property line still get confirmed on site. The software’s job is to stop you spending that visit on someone who wanted a 40-foot gate quote and a 400-foot budget.',
        ],
      },
      {
        heading: 'How to judge any fence quote tool',
        paragraphs: [
          'Run one of your real styles through it. If you cannot change the price yourself, it is not your quote. If the homeowner cannot finish on a phone, it will not get used after dinner, which is when most fence jobs are priced. If the lead arrives without a length, you still have a contact form.',
        ],
        bullets: [
          'Can a homeowner go from address to a price without calling?',
          'Can you change a price the same day cedar jumps?',
          'Does the lead include footage, gates, and a drawing?',
          'Is the page your brand, or a directory that also sends them to someone else?',
        ],
      },
    ],
  },
  {
    slug: 'how-to-quote-a-fence-job',
    title: 'How to quote a fence job',
    description:
      'The sequence that keeps a fence quote honest: measure the run, pick the style, add gates and tear-out, show tax, then book the visit to lock the number.',
    date: '2026-12-05',
    group: 'software',
    related: ['fence-estimating-software', 'sales-tax-on-fence-quotes', 'fence-cost-ontario'],
    faqs: [
      {
        question: 'Should a fence quote be one number or a range?',
        answer:
          'Give a range before the site visit and a locked number after you have seen the line, the slope, and the old fence. A single precise number from a phone photo is how fence quotes fall apart.',
      },
      {
        question: 'What has to be on the quote?',
        answer:
          'The address, the length, the height and material, the gates, whether the old fence comes out, and whether the figure includes sales tax. Without those, two quotes are not the same job.',
      },
    ],
    sections: [
      {
        heading: 'Start with the line, not the style',
        paragraphs: [
          'Style is what the homeowner wants to talk about. Length is what the price is made of. Walk the run or have them draw it on a satellite photo before you discuss board-on-board versus vinyl. A 90-foot privacy fence and a 180-foot one are different jobs even when the brochure is the same.',
          'Write the length in feet, including only the fence you will build. Openings for gates stay in the footage conversation as openings, not as free fence.',
        ],
      },
      {
        heading: 'Then the choices that move the price',
        paragraphs: [
          'Height, material, gates, and tear-out change the quote more reliably than a small difference in panel style. A 6-foot fence is a different product from a 4-foot fence. A double drive gate is not a rounding error. Hauling away an old cedar fence is its own line.',
        ],
        bullets: [
          'Height and material from the products you actually install.',
          'Single gates and double gates counted separately.',
          'Removal called out, or explicitly not included.',
          'Anything you will not know until you are there, listed as a site check rather than hidden inside the number.',
        ],
      },
      {
        heading: 'Say whether tax is in the number',
        paragraphs: [
          'Canadian fence quotes get compared on the phone. One company has spoken a pre-tax range and another has spoken an HST-included total. They sound far apart when they are not. Print the tax treatment on the quote. The rates themselves are in the sales-tax guide on this site.',
        ],
      },
      {
        heading: 'Lock it on site, the same week',
        paragraphs: [
          'The online range is there so the homeowner can decide to book you. The visit is there so you can confirm the property line and turn the range into one number. Reply the day the lead arrives, using their street and their footage, and put a day on the calendar before the range goes stale.',
        ],
      },
    ],
  },
  {
    slug: 'sales-tax-on-fence-quotes',
    title: 'Sales tax on a fence quote in Canada',
    description:
      'GST, HST, PST, and QST rates to show on a Canadian fence quote, and a worked example so the tax line is not a surprise at signing.',
    date: '2026-12-05',
    group: 'pricing',
    related: ['fence-cost-ontario', 'fence-cost-alberta', 'fence-cost-quebec', 'how-to-quote-a-fence-job'],
    faqs: [
      {
        question: 'Do fence contractors charge GST or HST?',
        answer:
          'On a taxable fence installation, yes, at the rate for the province where the work is supplied. Alberta is 5% GST. Ontario is 13% HST. The customer should see that line before they compare your quote with another company.',
      },
      {
        question: 'Is this tax advice?',
        answer:
          'No. These are the general GST, HST, PST, and QST rates published for ordinary taxable sales. Place of supply, exemptions, and registration are for your accountant. Confirm the rate you must charge before you print it on a quote.',
      },
    ],
    sections: [
      {
        heading: 'Put the tax line on the quote',
        paragraphs: [
          'Homeowners compare the last number they heard. If yours is before tax and the other quote is after tax, you sound more expensive than you are, or cheaper than you can build. Say “plus HST” or show the tax as its own line.',
          'The rates below are the general 2026 rates for an ordinary taxable sale. They come from the Canada Revenue Agency GST/HST table and the provincial sales-tax rates. They are not a ruling on your job.',
        ],
      },
      {
        heading: 'Rates to quote with',
        paragraphs: ['Use the rate for the province where the fence is installed.'],
        bullets: [
          'Alberta, Yukon, Northwest Territories, Nunavut: 5% GST.',
          'British Columbia: 5% GST plus 7% PST (12% combined).',
          'Saskatchewan: 5% GST plus 6% PST (11% combined).',
          'Manitoba: 5% GST plus 7% RST (12% combined).',
          'Ontario: 13% HST.',
          'Quebec: 5% GST plus 9.975% QST. QST applies to the price including GST, which is 14.975% of the pre-tax amount.',
          'Nova Scotia: 14% HST, the rate in effect since April 1, 2025.',
          'New Brunswick, Newfoundland and Labrador, Prince Edward Island: 15% HST.',
        ],
      },
      {
        heading: 'The same fence, two tax lines',
        paragraphs: [
          'Take a pre-tax quote of $10,000 as an example, not as a market price. In Ontario, 13% HST adds $1,300 and the total is $11,300. In Alberta, 5% GST adds $500 and the total is $10,500. The fence did not get cheaper. The tax did.',
          'In Quebec, GST on $10,000 is $500. QST is 9.975% of $10,500, which is $1,047.38. The tax together is $1,547.38, the same as 14.975% of the pre-tax amount.',
        ],
      },
    ],
  },
  {
    slug: 'fence-cost-ontario',
    title: 'Fence cost in Ontario',
    description:
      'How Ontario fence prices are built: installed ranges by material, 13% HST, and the municipal height rules that should be checked before the quote is promised.',
    date: '2026-12-05',
    group: 'pricing',
    related: ['fence-estimating-software-toronto', 'fence-estimating-software-ottawa', 'sales-tax-on-fence-quotes'],
    faqs: [
      {
        question: 'How much does a fence cost per foot in Ontario?',
        answer:
          'Contractors commonly talk in these installed ranges as a starting point: chain link about $15 to $30 a foot, pressure-treated wood about $30 to $55, PVC about $40 to $75, and ornamental metal about $50 to $90 or more. Ontario HST is extra unless the quote says it is included. Your city and your yard will move the number.',
      },
      {
        question: 'Is HST charged on a fence in Ontario?',
        answer:
          'A taxable fence installation in Ontario is charged 13% HST. On a $10,000 pre-tax quote, HST is $1,300. Say so on the quote.',
      },
    ],
    sections: [
      {
        heading: 'A range, then your yard',
        paragraphs: [
          'Ontario homeowners ask for a price per foot because that is how neighbours talk about the last fence on the street. The honest answer is a range until someone has measured the run. These installed ranges are the ones QuoteMyFence already publishes as a Canadian starting point, not a Toronto or Ottawa price list:',
        ],
        bullets: [
          'Chain link: about $15 to $30 per linear foot installed.',
          'Pressure-treated wood: about $30 to $55.',
          'PVC: about $40 to $75.',
          'Ornamental metal: about $50 to $90 or more.',
        ],
      },
      {
        heading: 'What moves an Ontario quote',
        paragraphs: [
          'Height, gates, tear-out, and access move it first. A backyard with a pool fence, a slope to the ravine, and an old fence to haul away is not the same job as a straight 4-foot side yard. Winter installs cost more in schedule even when the rate card does not change, because the season when posts can go in is shorter than the season when people request quotes.',
          'Ontario HST is 13%. A quote that hides it will not match the number the homeowner repeats to the next contractor.',
        ],
      },
      {
        heading: 'Check the city’s height rule before you promise it',
        paragraphs: [
          'Ontario cities write their own fence bylaws. A 6-foot privacy fence that is normal on a rear lot line can be illegal on a front lot or beside a driveway sightline. The quote should not promise a height the permit office will reject. Look up the municipality, including Toronto and Ottawa, before the style is locked.',
          'The measurement can still happen the night they fill out the quote. A satellite drawing gives you the footage. The bylaw check and the property line happen before you lock a single number.',
        ],
      },
    ],
  },
  {
    slug: 'fence-cost-alberta',
    title: 'Fence cost in Alberta',
    description:
      'Alberta fence quotes: installed ranges, 5% GST with no provincial sales tax, and wind, chinooks, and frost that change how the fence is built.',
    date: '2026-12-05',
    group: 'pricing',
    related: ['fence-estimating-software-calgary', 'fence-estimating-software-edmonton', 'sales-tax-on-fence-quotes'],
    faqs: [
      {
        question: 'How much does a fence cost in Alberta?',
        answer:
          'Use the same installed conversation ranges as a start: chain link about $15 to $30 a foot, pressure-treated wood about $30 to $55, PVC about $40 to $75, ornamental metal about $50 to $90 or more. Add 5% GST. Wind exposure and frost depth change the build, so the range is not a Calgary or Edmonton quote.',
      },
      {
        question: 'Do Alberta fence quotes include PST?',
        answer:
          'Alberta has no provincial sales tax. The sales tax on a taxable fence is 5% GST. A $10,000 pre-tax quote becomes $10,500 with GST.',
      },
    ],
    sections: [
      {
        heading: 'GST only, on purpose',
        paragraphs: [
          'Alberta fence quotes look lower beside an Ontario quote when someone compares tax-in totals. The work is not automatically cheaper. There is no PST. GST is 5%. On a $10,000 pre-tax example, the tax is $500. Write “plus GST” so a homeowner who just moved from a 13% HST province understands the line.',
        ],
      },
      {
        heading: 'Installed ranges to start from',
        paragraphs: [
          'These are Canadian conversation ranges, not a price book for Calgary or Edmonton lumber this week:',
        ],
        bullets: [
          'Chain link: about $15 to $30 per linear foot installed.',
          'Pressure-treated wood: about $30 to $55.',
          'PVC: about $40 to $75.',
          'Ornamental metal: about $50 to $90 or more.',
        ],
      },
      {
        heading: 'Wind, chinooks, and frost',
        paragraphs: [
          'A long prairie run takes wind that a sheltered Toronto lot does not. Posts, rails, and how the panels are fastened are part of the quote, not a upgrade you mention after the sale. Chinooks thaw the ground and freeze it again. Posts have to sit below the frost that actually happens on that lot, which is why a phone quote should stay a range until you have seen the yard.',
          'Calgary and Edmonton also differ from each other. Foothills lots and river-valley lots are not the same access or the same length. Measure before you honour a per-foot number you said on the phone.',
        ],
      },
    ],
  },
  {
    slug: 'fence-cost-british-columbia',
    title: 'Fence cost in British Columbia',
    description:
      'British Columbia fence quotes: installed ranges, 5% GST plus 7% PST, and rain, slopes, and tight lots that change the job.',
    date: '2026-12-05',
    group: 'pricing',
    related: ['fence-estimating-software-vancouver', 'sales-tax-on-fence-quotes', 'fence-estimating-software'],
    faqs: [
      {
        question: 'How much does a fence cost in BC?',
        answer:
          'Start from installed ranges of about $15 to $30 a foot for chain link, $30 to $55 for pressure-treated wood, $40 to $75 for PVC, and $50 to $90 or more for ornamental metal. GST and PST are separate. A slope or a lane house can move the quote more than the material.',
      },
      {
        question: 'What sales tax is on a fence in British Columbia?',
        answer:
          'A typical taxable installation is 5% GST plus 7% PST, 12% combined. On a $10,000 pre-tax example, tax is $1,200. Confirm the PST treatment of your labour and materials with your accountant before you print the line.',
      },
    ],
    sections: [
      {
        heading: 'Two taxes, one total',
        paragraphs: [
          'British Columbia charges 5% GST and 7% PST on a typical taxable sale. Combined, that is 12%. They are different taxes. A quote that says “plus tax” and then only adds GST will be short. On a $10,000 pre-tax example, 12% is $1,200.',
          'PST rules for real property and installed goods are specific. The rate above is the general retail rate. Have your accountant confirm how your labour and materials are taxed before that line is a promise.',
        ],
      },
      {
        heading: 'Rain and slopes price the job',
        paragraphs: [
          'Coastal yards stay wet. Wood that is fine in a dry climate needs a honest conversation about rot, and vinyl is often on the quote for that reason. Drainage along the line matters. A slope that looks mild on a listing photo is a stepped or racked fence when you are standing on it.',
          'The installed ranges to open with are the same Canadian starting points: chain link about $15 to $30 a foot, pressure-treated wood about $30 to $55, PVC about $40 to $75, ornamental metal about $50 to $90 or more. Vancouver lots are often shorter and harder to reach than those ranges assume. Measure the run.',
        ],
      },
    ],
  },
  {
    slug: 'fence-cost-quebec',
    title: 'Fence cost in Quebec',
    description:
      'Quebec fence quotes: installed ranges, GST plus QST, and why the quote has to make sense in French before it makes sense as a price.',
    date: '2026-12-05',
    group: 'pricing',
    related: ['fence-estimating-software-montreal', 'sales-tax-on-fence-quotes', 'how-to-quote-a-fence-job'],
    faqs: [
      {
        question: 'How much does a fence cost in Quebec?',
        answer:
          'Open with installed ranges of about $15 to $30 a foot for chain link, $30 to $55 for pressure-treated wood, $40 to $75 for PVC, and $50 to $90 or more for ornamental metal. Add GST and QST. The combined tax on a pre-tax amount is 14.975%.',
      },
      {
        question: 'How do GST and QST add up on a fence?',
        answer:
          'GST is 5% of the pre-tax price. QST is 9.975% of the price including GST. Together that is 14.975% of the pre-tax amount. On $10,000, the tax is $1,547.38.',
      },
    ],
    sections: [
      {
        heading: 'QST is calculated on top of GST',
        paragraphs: [
          'Quebec sales tax is the line contractors from other provinces get wrong. GST is 5% of the pre-tax price. QST is 9.975% of the GST-included price, not of the bare price. The two together equal 14.975% of the pre-tax amount. On a $10,000 example, GST is $500 and QST is $1,047.38.',
          'Show both lines. A homeowner in Montreal comparing you with a contractor who buried the tax will not do the math for you.',
        ],
      },
      {
        heading: 'The quote has to be readable',
        paragraphs: [
          'A large share of Quebec homeowners will read the quote in French first. A branded page that only makes sense in English loses the job before the price is the issue. If you install in Montreal, Laval, or Quebec City, the follow-up should use their language and their street, not a translated brochure with the wrong city on it.',
          'Installed ranges to start the conversation, not to finish it: chain link about $15 to $30 a foot, pressure-treated wood about $30 to $55, PVC about $40 to $75, ornamental metal about $50 to $90 or more. Older urban lots are short, shared, and full of things a satellite photo only hints at. Draw the length, then visit before you lock it.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-toronto',
    title: 'Fence estimating software in Toronto',
    description:
      'Toronto fence quotes are lost to drive time. Estimating software should deliver the footage before you cross the city.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-ontario', 'fence-estimating-software-ottawa', 'fence-estimating-software'],
    faqs: [
      {
        question: 'Why does a Toronto fence lead need footage attached?',
        answer:
          'A site visit in Toronto costs the gap between jobs. A lead with a drawn length tells you if it is a side yard or a full perimeter before you schedule the truck.',
      },
    ],
    sections: [
      {
        heading: 'The expensive part is the drive',
        paragraphs: [
          'Toronto fence companies do not lose money on the brochure. They lose it driving to a lead that was never a job. A name from a contact form somewhere in Etobicoke, when the crew is in Scarborough, is a half-day if you treat every inquiry as a visit.',
          'Fence estimating software in Toronto is useful when the homeowner has already traced the lot. You see the street, the length, and the style they picked from your prices. You call the ones with a real run. Ontario HST on that quote is 13%, and it should be on the page they saw.',
        ],
      },
      {
        heading: 'Lots are small and the rules are local',
        paragraphs: [
          'Toronto yards are often a side yard, a rear line, and a gate, not a rural perimeter. Footage is short, so a wrong gate or a missed tear-out is a large share of the price. The city also sets fence height rules that are not the same as Mississauga or Pickering. Do not promise a front-yard height from memory. The drawing can be done the night they inquire. The bylaw and the property line are confirmed before the number is locked.',
          'Put the quote link on the Google Business Profile, not only on a website they never find. That is where Toronto homeowners look after they photograph a fence on their street.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-ottawa',
    title: 'Fence estimating software in Ottawa',
    description:
      'Ottawa fence quotes have to survive freeze-thaw clay and a homeowner who may want the follow-up in French or English.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-ontario', 'fence-estimating-software-toronto', 'fence-estimating-software-montreal'],
    faqs: [
      {
        question: 'What should an Ottawa fence quote include?',
        answer:
          'The length, the height, the material, the gates, tear-out, and 13% Ontario HST stated clearly. Freeze-thaw and the property line are why the first number stays a range.',
      },
    ],
    sections: [
      {
        heading: 'A short building season, a long request season',
        paragraphs: [
          'Ottawa homeowners request fences in March. Posts go in when the ground allows. The companies that answer with the street and the footage while the lead is still warm book the spring. The companies that send “thanks for your inquiry” meet that homeowner again in a competitor’s inbox.',
          'QuoteMyFence gives them a range from your catalog after they draw the line. You get the drawing. Ontario HST is 13% and belongs on that range so an Ottawa quote can be compared with another Ottawa quote.',
        ],
      },
      {
        heading: 'Clay, frost, and two languages',
        paragraphs: [
          'A lot of Ottawa lots move. Freeze-thaw is not a footnote on a clay yard. The online range should not pretend you have already designed the post depth. It should get you the visit where you can.',
          'Part of the city will answer a French follow-up more readily than an English one, and the reverse is also true. The lead has their name and their address. The first text can match the language they used. A satellite measurement does not care which language the button was in. The follow-up does.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-calgary',
    title: 'Fence estimating software in Calgary',
    description:
      'Calgary fence quotes deal with wind, chinooks, and 5% GST. The software should capture long footage before you drive.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-alberta', 'fence-estimating-software-edmonton', 'sales-tax-on-fence-quotes'],
    faqs: [
      {
        question: 'How is a Calgary fence quote different from an Ontario quote?',
        answer:
          'The sales tax is 5% GST, not 13% HST. Wind and freeze-thaw change the build. Longer suburban runs mean the footage is the quote. Get the length before you drive.',
      },
    ],
    sections: [
      {
        heading: 'Footage is the whole price',
        paragraphs: [
          'Calgary lots on the edge of the city are long. A per-foot number said from memory becomes a very large miss when the run is 180 feet and not 80. Fence estimating software should make the homeowner draw that run on the satellite photo of their own lot, then apply your price, not a national average.',
          'Alberta GST is 5%. There is no provincial sales tax. Say that on the quote. A family that moved from Ontario will compare your tax-in total with the HST-included number they remember, and you want that comparison to be fair.',
        ],
      },
      {
        heading: 'Wind and chinooks are part of the spec',
        paragraphs: [
          'A privacy fence in Calgary takes wind that a fenced-in Toronto row does not. Chinooks thaw the ground and freeze it again. The range they see online can use your wood and vinyl prices. The post plan is what you confirm on site. The lead is still worth more if it arrives with a length and a style, because you already know which price book you are opening.',
          'Hail and sun also change the material conversation. Vinyl and wood are both normal asks. Have both in the catalog so the homeowner is not inventing a product you do not sell.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-edmonton',
    title: 'Fence estimating software in Edmonton',
    description:
      'Edmonton fence companies quote into a short install season. The lead needs a length on it before the ground thaws.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-alberta', 'fence-estimating-software-calgary', 'how-to-quote-a-fence-job'],
    faqs: [
      {
        question: 'When should an Edmonton fence quote go out?',
        answer:
          'The day the lead arrives, including in late winter. The install season is shorter than the season people request quotes. A lead with footage can be booked before the ground is ready.',
      },
    ],
    sections: [
      {
        heading: 'Book the job before the ground is ready',
        paragraphs: [
          'Edmonton’s install window is the constraint. Quotes that wait for a warm week collide with every other quote that waited. If the homeowner drew the fence in February, you can price the range, book the visit, and know the footage while the schedule is still yours.',
          'GST is 5%. The quote should show it. A river-valley lot and a new suburban lot are different access and different length. The satellite drawing is how you tell them apart without a 40-minute drive to find out it was a short side yard.',
        ],
      },
      {
        heading: 'Frost is why the first number is a range',
        paragraphs: [
          'Posts have to get below the frost that lot actually sees. That is a site decision. Estimating software should not invent a post depth from a postal code. It should stop you from also inventing the length. Style, height, gates, and tear-out can be chosen from your catalog. Depth, line, and the old fence get confirmed when you are there, then the range becomes one number.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-vancouver',
    title: 'Fence estimating software in Vancouver',
    description:
      'Vancouver fence quotes are short runs, wet ground, and 12% tax. Estimating software should get the length before you cross a bridge.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-british-columbia', 'fence-estimating-software', 'sales-tax-on-fence-quotes'],
    faqs: [
      {
        question: 'What tax goes on a Vancouver fence quote?',
        answer:
          'British Columbia’s general sales taxes are 5% GST and 7% PST, 12% combined. Confirm how PST applies to your installed labour and materials before the line is final. Do not quote “plus GST” and stop there.',
      },
    ],
    sections: [
      {
        heading: 'The bridge is the cost',
        paragraphs: [
          'A lead in Vancouver with no length is a guess about whether you are crossing a bridge for 30 feet or 130. Fence estimating software pays for itself when the drawing is done before the dispatch. The homeowner has the satellite photo. They can trace a small lot more carefully than they can guess “about average.”',
          'Show GST and PST. The general combined rate is 12%. A quote that only mentions GST will not match the number they owe.',
        ],
      },
      {
        heading: 'Wet ground and tight access',
        paragraphs: [
          'Rain is the design constraint. Talk about how the wood will live, or quote vinyl because that is what you stand behind here. Lanes, slopes, and houses built to the setback mean the pretty line on a photo is not always the line you can build. The online range gets the style and the footage. You lock the number after you have seen the lane.',
          'Put the link where the search happens. Vancouver homeowners find fence companies on Google, then on the company site. The button should open the quote, not a form that asks them to describe the yard in a paragraph.',
        ],
      },
    ],
  },
  {
    slug: 'fence-estimating-software-montreal',
    title: 'Fence estimating software in Montreal',
    description:
      'Montreal fence quotes need GST, QST, and a follow-up the homeowner can read. The measurement can still happen on a map.',
    date: '2026-12-05',
    group: 'city',
    related: ['fence-cost-quebec', 'fence-estimating-software-ottawa', 'sales-tax-on-fence-quotes'],
    faqs: [
      {
        question: 'What taxes are on a Montreal fence quote?',
        answer:
          'GST is 5% of the pre-tax price. QST is 9.975% of the price including GST. Together that is 14.975% of the pre-tax amount. Show both lines.',
      },
    ],
    sections: [
      {
        heading: 'Language first, then the price',
        paragraphs: [
          'A Montreal homeowner who cannot read the quote will not compare it fairly. Fence estimating software does not translate your follow-up for you. It does put their name, their street, and their footage on the lead so the first text can be written in the language they used, about the yard they drew.',
          'GST and QST both belong on the total. QST is charged on the GST-included amount. On a $10,000 pre-tax example the combined tax is $1,547.38. Leave either line off and the comparison with another Montreal contractor is fiction.',
        ],
      },
      {
        heading: 'Short urban lines',
        paragraphs: [
          'Many Montreal jobs are a rear line, a shared side, and a gate, on a lot that is older than the fence style they picked. Satellite footage is a start. It will not show the neighbour’s shed, the slope you only see on foot, or a line that is not where the photo suggests. Use the drawing to decide the visit is worth it. Use the visit to lock the number.',
          'The installed ranges to open with are national starting points, not a Montreal price list: chain link about $15 to $30 a foot, pressure-treated wood about $30 to $55, PVC about $40 to $75, ornamental metal about $50 to $90 or more. Your catalog prices replace those ranges the moment the quote link is yours.',
        ],
      },
    ],
  },
];

export function getSeoGuide(slug: string): SeoGuide | undefined {
  return seoGuides.find((guide) => guide.slug === slug);
}
