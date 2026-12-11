// The stores the app starts with, and each one's official weekly ad page.
// The app only links to these pages; the user opens them and takes screenshots.
// Links checked 2026-12-11. Stores change their sites, so update a link here if it stops working.
export const DEFAULT_STORES = [
  { name: "Publix", adUrl: "https://www.publix.com/savings/weekly-ad" },
  { name: "ALDI", adUrl: "https://www.aldi.us/weekly-specials/our-weekly-ads/" },
  { name: "Winn-Dixie", adUrl: "https://www.winndixie.com/weeklyad" },
];

export const CATEGORY_LABELS = {
  produce: "Produce",
  meat_seafood: "Meat & seafood",
  dairy_eggs: "Dairy & eggs",
  bakery: "Bakery",
  pantry: "Pantry",
  frozen: "Frozen",
  snacks_drinks: "Snacks & drinks",
  deli: "Deli",
  household: "Household",
  other: "Other",
};

export const DEAL_LABELS = {
  bogo: "BOGO",
  multi_buy: "Multi-buy",
  percent_off: "% off",
  coupon: "Coupon",
  sale: "Sale",
  other: "Deal",
};
