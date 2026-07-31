// Currency formatting utilities
export const CURRENCY_SYMBOLS: Record<string, string> = {
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
  'CAD': 'C$',
  'SLE': 'NLe'
};

export const CURRENCY_NAMES: Record<string, string> = {
  'USD': 'US Dollar',
  'EUR': 'Euro',
  'GBP': 'British Pound',
  'CAD': 'Canadian Dollar',
  'SLE': 'Sierra Leone Leone'
};

export function formatCurrency(amount: number, currency: string = 'SLE'): string {
  const symbol = CURRENCY_SYMBOLS[currency] || 'NLe';
  
  // For Sierra Leone Leone, format with appropriate decimal places
  if (currency === 'SLE') {
    return `${symbol} ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }
  
  // For other currencies, use standard formatting
  return `${symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function getCurrencySymbol(currency: string = 'SLE'): string {
  return CURRENCY_SYMBOLS[currency] || 'NLe';
}

export function getCurrencyName(currency: string = 'SLE'): string {
  return CURRENCY_NAMES[currency] || 'Sierra Leone Leone';
}
