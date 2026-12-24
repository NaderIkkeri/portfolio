/* Made-up records for the Opportunity Hub demo, and the rules it runs on. No real customer, person or price. */

export const statuses = {
  Open: '#3b82f6',
  Quotation: '#6366f1',
  Replied: '#06b6d4',
  Converted: '#10b981',
  Lost: '#ef4444',
};
export const stages = {
  'Open query': '#3b82f6',
  Clarification: '#eab308',
  Sourcing: '#06b6d4',
  'Quote received': '#8b5cf6',
  'Quote submitted': '#6366f1',
  Negotiation: '#ec4899',
  'Bid won': '#84cc16',
  'Bid lost': '#dc2626',
};
export const terms = ['EXW', 'FCA', 'CIF', 'DDP'];
export const people: Record<string, string> = { You: '#0e7490', Sara: '#7c3aed', Omar: '#c2410c', Lina: '#047857' };

export type Opportunity = {
  id: string;
  title: string;
  customer: string;
  status: string;
  stage: string;
  value: number;
  /** yyyy-mm-dd, or empty */
  due: string;
  people: string[];
  liked: boolean;
  rfq: string;
  terms: string;
  note: string;
};
export type Field = 'title' | 'customer' | 'status' | 'stage' | 'value' | 'due' | 'rfq' | 'terms' | 'note';

/** The demo's own date, a Monday, so its groups never go stale */
export const today = '2027-01-11';

type Row = [string, string, string, string, number, string, string[], boolean?];
export const opportunities: Opportunity[] = (
  [
    ['Gate valves for shutdown', 'Example Refinery Co.', 'Open', 'Clarification', 48200, '2027-01-08', ['You', 'Sara'], true],
    ['Corrosion inhibitor, 25 kg drums', 'Sample Petrochem', 'Quotation', 'Quote submitted', 31500, '2027-01-11', ['You']],
    ['XLPE cable, 4 core', 'Demo Power Works', 'Open', 'Sourcing', 22750, '2027-01-11', ['Omar', 'Lina']],
    ['Pressure gauges, 0 to 16 bar', 'Example Refinery Co.', 'Replied', 'Quote received', 9400, '2027-01-12', ['Lina']],
    ['Demulsifier, yearly contract', 'Placeholder Gas', 'Quotation', 'Negotiation', 126000, '2027-01-14', ['You', 'Omar'], true],
    ['Stud bolts and gaskets', 'Sample Petrochem', 'Open', 'Open query', 6800, '2027-01-15', ['Sara']],
    ['Heat exchanger spares', 'Demo Power Works', 'Converted', 'Bid won', 84300, '2027-01-19', ['You', 'Sara']],
    ['Lab chemicals, mixed list', 'Placeholder Gas', 'Converted', 'Bid won', 37900, '2027-01-21', ['You']],
    ['Flange adapters, duplex steel', 'Example Refinery Co.', 'Lost', 'Bid lost', 15200, '2027-02-04', ['Omar']],
    ['Cooling tower treatment', 'Demo Power Works', 'Open', 'Sourcing', 58600, '', ['You', 'Lina']],
  ] as Row[]
).map(([title, customer, status, stage, value, due, assigned, liked = false], i) => ({
  id: `OPP-${String(i + 101).padStart(4, '0')}`,
  title,
  customer,
  status,
  stage,
  value,
  due,
  people: assigned,
  liked,
  rfq: `RFQ-${7040 + i * 13}`,
  terms: terms[i % terms.length],
  note: 'Client asked for datasheets with the offer.',
}));

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const groups = ['Overdue', 'Today', 'Tomorrow', ...days, 'Next week', 'Later', 'No date'];

export function groupOf(due: string) {
  if (!due) return 'No date';
  const away = (Date.parse(due) - Date.parse(today)) / 86_400_000;
  const monday = (new Date(today).getUTCDay() + 6) % 7; // days since Monday
  if (away < 0) return 'Overdue';
  if (away < 2) return away === 0 ? 'Today' : 'Tomorrow';
  if (monday + away < 7) return days[monday + away];
  return monday + away < 14 ? 'Next week' : 'Later';
}

/** Someone else's change to one field. It lands, unless you are in that field: then your text stays. */
export function receive(mine: Opportunity, field: Field, value: string | number, editing?: string): Opportunity {
  return editing === field ? mine : { ...mine, [field]: value };
}
