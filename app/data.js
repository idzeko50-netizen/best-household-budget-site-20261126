// Hearth Ledger — the household's own records.
//
// The Okafor household is a fictional example household (two adults, one
// child, renting in Columbus, Ohio). Its ledger is its own records, not
// national data. National figures live in BENCHMARKS below, each with its
// source and year; see RESEARCH.md for how every number was verified.
//
// Money is stored in whole cents where it is a transaction amount, and in
// whole dollars for budgets, so the sums come out exact.

export const HOUSEHOLD = {
  name: 'The Okafor household',
  place: 'Columbus, Ohio · two adults, one child, renting',
  note: 'Example household — a fictional ledger, not national data.',
};

// Spending categories, in the order the site shows them. `group` puts each
// category into one of the 50/30/20 buckets; `bls` names the matching BLS
// Consumer Expenditure Survey category for the Plan page comparison.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', group: 'needs', color: '#1d4d38', bls: 'Housing' },
  { id: 'utilities', label: 'Utilities', group: 'needs', color: '#3e7a5e', bls: 'Housing' },
  { id: 'groceries', label: 'Groceries', group: 'needs', color: '#7a9b3f', bls: 'Food at home' },
  { id: 'dining', label: 'Dining out', group: 'wants', color: '#c98a2e', bls: 'Food away from home' },
  { id: 'transport', label: 'Transport', group: 'needs', color: '#2e6f8e', bls: 'Transportation' },
  { id: 'healthcare', label: 'Healthcare', group: 'needs', color: '#7a4a6e', bls: 'Healthcare' },
  { id: 'insurance', label: 'Insurance', group: 'needs', color: '#4a5d7a', bls: 'Personal insurance and pensions' },
  { id: 'entertainment', label: 'Entertainment', group: 'wants', color: '#b4552d', bls: 'Entertainment' },
  { id: 'clothing', label: 'Clothing', group: 'wants', color: '#8a6d3b', bls: 'Apparel and services' },
  { id: 'personal', label: 'Personal care', group: 'needs', color: '#5d7a4a', bls: 'Personal care products and services' },
  { id: 'education', label: 'Education', group: 'needs', color: '#6b5d8e', bls: 'Education' },
];

// The monthly plan: what the household means to spend, per category.
// Savings is a plan line too — money moved to savings on purpose.
export const PLAN = {
  housing: 1450,
  utilities: 215,
  groceries: 640,
  dining: 200,
  transport: 380,
  healthcare: 275,
  insurance: 315,
  entertainment: 160,
  clothing: 100,
  personal: 120,
  education: 130,
  savings: 1200,
};

// Recorded category actuals, dollars, per month. Each row sums to that
// month's recorded spending (see MONTHS). November is the detailed month:
// every dollar here is the sum of dated receipts in TRANSACTIONS.
export const ACTUALS = {
  '2026-01': [1450, 246, 612, 168, 322, 240, 310, 96, 48, 88, 120],
  '2026-02': [1450, 228, 589, 142, 298, 165, 310, 84, 36, 82, 120],
  '2026-03': [1450, 214, 634, 196, 345, 210, 310, 188, 112, 94, 120],
  '2026-04': [1450, 186, 618, 178, 331, 148, 310, 142, 58, 91, 120],
  '2026-05': [1450, 172, 605, 204, 356, 172, 310, 156, 44, 89, 120],
  '2026-06': [1450, 198, 671, 286, 402, 158, 310, 264, 86, 98, 120],
  '2026-07': [1450, 224, 639, 238, 378, 196, 310, 198, 52, 93, 120],
  '2026-08': [1450, 236, 662, 224, 364, 224, 310, 176, 148, 97, 120],
  '2026-09': [1450, 182, 598, 171, 329, 152, 310, 128, 42, 86, 120],
  '2026-10': [1450, 196, 627, 189, 348, 178, 310, 164, 66, 92, 120],
  '2026-11': [1450, 198, 648, 214, 361, 185, 310, 172, 64, 96, 120],
};

// Monthly take-home pay and savings, dollars. Take-home is $5,850 except
// March and October ($5,900, a third payday) and June ($6,100, overtime).
export const MONTHS = [
  { key: '2026-01', label: 'January 2026', income: 5850, saved: 1050 },
  { key: '2026-02', label: 'February 2026', income: 5850, saved: 1100 },
  { key: '2026-03', label: 'March 2026', income: 5900, saved: 1000 },
  { key: '2026-04', label: 'April 2026', income: 5850, saved: 1150 },
  { key: '2026-05', label: 'May 2026', income: 5850, saved: 1100 },
  { key: '2026-06', label: 'June 2026', income: 6100, saved: 1200 },
  { key: '2026-07', label: 'July 2026', income: 5850, saved: 1050 },
  { key: '2026-08', label: 'August 2026', income: 5850, saved: 950 },
  { key: '2026-09', label: 'September 2026', income: 5850, saved: 1150 },
  { key: '2026-10', label: 'October 2026', income: 5900, saved: 1100 },
  { key: '2026-11', label: 'November 2026', income: 5850, saved: 1100 },
];

// November 2026, receipt by receipt. Amounts are cents. The rows sum to
// the November actuals above, category by category.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', category: 'housing', payee: 'Maple Court Apartments', note: 'November rent', amount: 145000 },
  { id: 't02', date: '2026-11-01', category: 'insurance', payee: 'State Farm', note: 'Car insurance, monthly premium', amount: 21000 },
  { id: 't03', date: '2026-11-02', category: 'groceries', payee: 'Kroger', note: 'Weekly shop', amount: 14820 },
  { id: 't04', date: '2026-11-02', category: 'transport', payee: 'Speedway', note: 'Gas', amount: 4120 },
  { id: 't05', date: '2026-11-03', category: 'utilities', payee: 'Columbus Water', note: 'Water bill', amount: 4600 },
  { id: 't06', date: '2026-11-03', category: 'education', payee: 'Columbus After-School Program', note: 'November session', amount: 12000 },
  { id: 't07', date: '2026-11-04', category: 'dining', payee: 'Donatos Pizza', note: 'Pizza night', amount: 3850 },
  { id: 't08', date: '2026-11-05', category: 'utilities', payee: 'AEP Ohio', note: 'Electric bill', amount: 11200 },
  { id: 't09', date: '2026-11-05', category: 'healthcare', payee: 'CVS Pharmacy', note: 'Prescription refill', amount: 2840 },
  { id: 't10', date: '2026-11-06', category: 'transport', payee: 'Shell', note: 'Gas', amount: 3875 },
  { id: 't11', date: '2026-11-07', category: 'entertainment', payee: 'AMC Theatres', note: 'Movie night, two tickets', amount: 3200 },
  { id: 't12', date: '2026-11-08', category: 'groceries', payee: 'Kroger', note: 'Weekly shop', amount: 19075 },
  { id: 't13', date: '2026-11-08', category: 'personal', payee: 'Great Clips', note: 'Haircut', amount: 3500 },
  { id: 't14', date: '2026-11-09', category: 'entertainment', payee: 'Netflix', note: 'Monthly subscription', amount: 1549 },
  { id: 't15', date: '2026-11-10', category: 'transport', payee: 'Valvoline', note: 'Oil change', amount: 6800 },
  { id: 't16', date: '2026-11-11', category: 'healthcare', payee: 'Dental Care of Columbus', note: 'Checkup copay', amount: 4500 },
  { id: 't17', date: '2026-11-12', category: 'utilities', payee: 'Spectrum', note: 'Internet, monthly', amount: 4000 },
  { id: 't18', date: '2026-11-13', category: 'dining', payee: 'Thai Orchid', note: 'Takeout', amount: 4230 },
  { id: 't19', date: '2026-11-14', category: 'transport', payee: 'Speedway', note: 'Gas', amount: 4210 },
  { id: 't20', date: '2026-11-14', category: 'entertainment', payee: 'Nationwide Arena', note: 'Concert tickets, two', amount: 6800 },
  { id: 't21', date: '2026-11-15', category: 'groceries', payee: 'Kroger', note: 'Weekly shop', amount: 16540 },
  { id: 't22', date: '2026-11-15', category: 'insurance', payee: 'Lemonade', note: 'Renters insurance, monthly', amount: 2500 },
  { id: 't23', date: '2026-11-16', category: 'clothing', payee: 'Target', note: "Kid's winter coat", amount: 4200 },
  { id: 't24', date: '2026-11-17', category: 'healthcare', payee: 'CVS Pharmacy', note: 'Prescription refill', amount: 3160 },
  { id: 't25', date: '2026-11-18', category: 'dining', payee: 'Fox in the Snow', note: 'Coffee and pastries', amount: 1840 },
  { id: 't26', date: '2026-11-18', category: 'personal', payee: 'Target', note: 'Toiletries', amount: 2750 },
  { id: 't27', date: '2026-11-20', category: 'insurance', payee: 'Northwestern Mutual', note: 'Life insurance, monthly', amount: 7500 },
  { id: 't28', date: '2026-11-21', category: 'dining', payee: 'The Eagle', note: 'Dinner out, family of three', amount: 7640 },
  { id: 't29', date: '2026-11-21', category: 'entertainment', payee: 'Columbus Museum of Art', note: 'Board game and museum tickets', amount: 5651 },
  { id: 't30', date: '2026-11-22', category: 'groceries', payee: 'Kroger', note: 'Weekly shop', amount: 14365 },
  { id: 't31', date: '2026-11-23', category: 'clothing', payee: 'Old Navy', note: 'Socks and basics', amount: 2200 },
  { id: 't32', date: '2026-11-24', category: 'healthcare', payee: 'Nationwide Children\u2019s Hospital', note: 'Pediatric visit copay', amount: 8000 },
  { id: 't33', date: '2026-11-25', category: 'transport', payee: 'Firestone', note: 'Brake pads and tire rotation', amount: 17095 },
  { id: 't34', date: '2026-11-25', category: 'personal', payee: 'Great Clips', note: "Kid's haircut and toiletries", amount: 3350 },
  { id: 't35', date: '2026-11-27', category: 'dining', payee: 'North Market', note: 'Lunch after Thanksgiving', amount: 3840 },
];

// Savings moves: transfers out of the spending account and into savings.
// Shown with the goals, not counted as spending.
export const TRANSFERS = [
  { id: 's01', date: '2026-11-01', note: 'Transfer to emergency fund', amount: 60000 },
  { id: 's02', date: '2026-11-15', note: 'Transfer to emergency fund', amount: 50000 },
];

// Savings goals: the household's own targets.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Six months of essentials, kept in a high-yield savings account.', target: 10000, saved: 6400 },
  { id: 'g2', name: 'New car fund', detail: 'Replace the 2016 Civic before the next inspection.', target: 8000, saved: 2150 },
  { id: 'g3', name: 'Summer trip 2027', detail: 'A week at the lake with the grandparents.', target: 2500, saved: 900 },
  { id: 'g4', name: 'Christmas gifts', detail: 'Gifts for family, bought a little at a time.', target: 600, saved: 420 },
];

// National benchmarks, each labelled with source and year on the Plan page.
// BLS Consumer Expenditure Survey 2024 (Report 1119, Table 2): average
// annual expenditures of all US consumer units. Monthly = annual / 12.
// Census Bureau, American Community Survey 2024 1-year estimates, table
// B19013: median household income $81,604 a year.
export const BENCHMARKS = {
  source: 'U.S. Bureau of Labor Statistics, Consumer Expenditure Survey 2024 (Report 1119)',
  incomeSource: 'U.S. Census Bureau, American Community Survey 2024, table B19013',
  totalAnnual: 78535,
  incomeBeforeTaxAnnual: 104207,
  medianIncomeAnnual: 81604,
  rows: [
    { label: 'Housing', annual: 26266, share: 33.4 },
    { label: 'Transportation', annual: 13318, share: 17.0 },
    { label: 'Food', annual: 10169, share: 12.9 },
    { label: 'Personal insurance & pensions', annual: 9797, share: 12.5 },
    { label: 'Healthcare', annual: 6197, share: 7.9 },
    { label: 'Entertainment', annual: 3609, share: 4.6 },
    { label: 'Apparel & services', annual: 2001, share: 2.6 },
    { label: 'Education', annual: 1569, share: 2.0 },
    { label: 'Personal care', annual: 978, share: 1.2 },
    { label: 'Alcoholic beverages', annual: 643, share: 0.8 },
    { label: 'Tobacco', annual: 352, share: 0.4 },
    { label: 'Miscellaneous', annual: 1218, share: 1.6 },
    { label: 'Cash contributions', annual: 2292, share: 2.9 },
    { label: 'Reading', annual: 125, share: 0.2 },
  ],
};

// The 50/30/20 rule: Elizabeth Warren and Amelia Warren Tyagi,
// "All Your Worth: The Ultimate Lifetime Money Plan" (2005). Applied to
// take-home pay: 50% needs, 30% wants, 20% savings and extra debt payment.
export const RULE_503020 = {
  source: 'Elizabeth Warren & Amelia Warren Tyagi, All Your Worth (2005)',
  needs: 50,
  wants: 30,
  savings: 20,
};
