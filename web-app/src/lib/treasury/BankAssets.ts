/**
 * LYNTRA OS — Treasury Bank Assets Mapping
 * Centralized source for bank logos and product icons.
 */

export const BANK_LOGOS: Record<string, string> = {
  "BBVA": "/assets/banks/bbva.png",
  "Santander Empresas": "/assets/banks/santander.png",
  "Caixabank": "/assets/banks/caixabank.png",
  "Banco Sabadell": "/assets/banks/sabadell.png",
  "American Express": "/assets/banks/amex.png",
  "Caja de efectivo": "/assets/banks/cash.png",
  "HSBC": "/assets/banks/hsbc.png", // Added based on context
  "Standard": "/assets/banks/standard.png" // Fallback reference
};

export const PRODUCT_ICONS: Record<string, string> = {
  "account": "/assets/bank-products/account.png",
  "card": "/assets/bank-products/card.png",
  "loan": "/assets/bank-products/loan.png",
  "policy": "/assets/bank-products/policy.png",
  "deposit": "/assets/bank-products/deposit.png",
  "credit-line": "/assets/bank-products/credit-line.png"
};

export const getBankLogo = (bankName: string) => {
  return BANK_LOGOS[bankName] || "/assets/banks/standard.png";
};

export const getProductIcon = (productType: string) => {
  return PRODUCT_ICONS[productType] || "/assets/bank-products/account.png";
};
