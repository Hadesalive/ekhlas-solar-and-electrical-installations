// Currency Exchange Rate Service
// Automatically converts prices to user's selected currency

export interface CurrencyRates {
  [key: string]: number;
}

class CurrencyService {
  private rates: CurrencyRates = {};
  private lastUpdate: number = 0;
  private readonly CACHE_DURATION = 60 * 60 * 1000; // 1 hour

  // Get exchange rates for automatic price conversion
  async getExchangeRates(baseCurrency: string = 'SLE'): Promise<CurrencyRates> {
    const now = Date.now();
    
    // Return cached rates if they're still valid
    if (this.rates[baseCurrency] && (now - this.lastUpdate) < this.CACHE_DURATION) {
      return this.rates;
    }

    try {
      // Try to get real-time rates from free API
      const rates = await this.fetchExchangeRates(baseCurrency);
      
      if (rates && Object.keys(rates).length > 0) {
        this.rates = rates;
        this.lastUpdate = now;
        return rates;
      }
    } catch {
      // console.error('Error fetching exchange rates:', error);
    }

    // Fallback to estimated rates if API fails
    return this.getFallbackRates(baseCurrency);
  }

  private async fetchExchangeRates(baseCurrency: string): Promise<CurrencyRates | null> {
    try {
      // Using exchangerate-api.com (free tier, no API key required)
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
      if (!response.ok) throw new Error('API response not ok');
      
      const data = await response.json();
      return data.rates || null;
    } catch {
      // console.error('Exchange rate API failed:', error);
      return null;
    }
  }

  private getFallbackRates(baseCurrency: string): CurrencyRates {
    // Fallback rates (approximate as of 2024)
    const fallbackRates: { [key: string]: CurrencyRates } = {
      'SLE': {
        'USD': 0.00042, // 1 SLE = 0.00042 USD
        'EUR': 0.00039, // 1 SLE = 0.00039 EUR
        'GBP': 0.00033, // 1 SLE = 0.00033 GBP
        'CAD': 0.00057, // 1 SLE = 0.00057 CAD
        'SLE': 1.0      // 1 SLE = 1 SLE
      },
      'USD': {
        'SLE': 2380.95, // 1 USD = 2380.95 SLE
        'EUR': 0.93,    // 1 USD = 0.93 EUR
        'GBP': 0.79,    // 1 USD = 0.79 GBP
        'CAD': 1.36,    // 1 USD = 1.36 CAD
        'USD': 1.0      // 1 USD = 1 USD
      }
    };

    return fallbackRates[baseCurrency] || fallbackRates['SLE'];
  }

  // Convert price to user's selected currency
  async convertPrice(
    price: number, 
    fromCurrency: string, 
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) return price;

    const rates = await this.getExchangeRates(fromCurrency);
    const rate = rates[toCurrency];

    if (!rate) {
      // console.error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
      return price; // Return original price if conversion fails
    }

    return price * rate;
  }

  // Get last update time
  getLastUpdateTime(): string {
    if (this.lastUpdate === 0) return 'Never';
    return new Date(this.lastUpdate).toLocaleString();
  }

  // Clear cache (force refresh)
  clearCache(): void {
    this.rates = {};
    this.lastUpdate = 0;
  }
}

// Export singleton instance
export const currencyService = new CurrencyService();

// Helper function to automatically format prices in user's currency
export async function formatPriceInUserCurrency(
  price: number,
  baseCurrency: string,
  userCurrency: string
): Promise<string> {
  if (baseCurrency === userCurrency) {
    return formatCurrency(price, userCurrency);
  }

  try {
    const convertedPrice = await currencyService.convertPrice(price, baseCurrency, userCurrency);
    return formatCurrency(convertedPrice, userCurrency);
  } catch {
    // console.error('Price conversion failed:', error);
    return formatCurrency(price, baseCurrency); // Fallback to original currency
  }
}

// Import the existing formatCurrency function
import { formatCurrency } from '@/lib/currency';
