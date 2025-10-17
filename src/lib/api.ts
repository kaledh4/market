import { ChartDataPoint, NewsArticle } from '@/lib/types';
import { subDays, format } from 'date-fns';
import fetch from 'node-fetch';

const NEWS_API_BASE_URL = 'https://newsapi.org/v2/everything';
const NEWS_API_KEY = process.env.NEWS_API_KEY || '80bb488adbdb45e7af4654d43934018b';

// --- FALLBACK DATA ---
const generateFallbackData = (days: number, base: number, volatility: number): ChartDataPoint[] => {
    return Array.from({ length: days }, (_, i) => ({
      date: format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd'),
      value: base + Math.sin(i / 20) * (base * volatility/100) + (Math.random() - 0.5) * (base * volatility/100 * 0.5),
    }));
};
const fallbackNews: NewsArticle[] = [
    { title: "Global Markets Rally on Positive Economic Outlook", source: { name: "Financial Times" }, url: "#" },
    { title: "Tech Stocks Surge as AI Continues to Drive Innovation", source: { name: "Bloomberg" }, url: "#" },
    { title: "Federal Reserve Hints at Pausing Interest Rate Hikes", source: { name: "Reuters" }, url: "#" },
    { title: "Cryptocurrency Market Faces Increased Regulatory Scrutiny", source: { name: "The Wall Street Journal" }, url: "#" },
    { title: "Gold Prices Fluctuate Amidst Geopolitical Tensions", source: { name: "Associated Press" }, url: "#" },
];

// Helper function to handle API calls and basic error handling
async function fetchApiData(url: string, options: any = {}) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      console.error(`API request failed: ${response.statusText} for URL: ${url}`);
      return null;
    }
    const data = await response.json();
    if (data.status === 'error') {
      console.error('NewsAPI error:', data.message);
      return null;
    }
    return data;
  } catch (error) {
    console.error('Failed to fetch from API:', error);
    return null;
  }
}

// Fetch daily time series for S&P 500 Index from a public endpoint
async function getSP500Prices(): Promise<ChartDataPoint[]> {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/%5EGSPC?region=US&lang=en-US&includePrePost=false&interval=1d&useYfid=true&range=100d&corsDomain=finance.yahoo.com&.tsrc=finance`;
    try {
        const data = await fetchApiData(url, { headers: { 'User-Agent': 'Mozilla/5.0' }});
        if (!data || !data.chart || !data.chart.result || !data.chart.result[0]) {
            console.error('Invalid S&P 500 data received');
            return generateFallbackData(100, 5000, 15); // Adjusted base for index
        }
        const timestamps = data.chart.result[0].timestamp;
        const prices = data.chart.result[0].indicators.quote[0].close;

        const validData = timestamps
          .map((ts: number, i: number) => ({
              date: format(new Date(ts * 1000), 'yyyy-MM-dd'),
              value: prices[i],
          }))
          .filter((point: { value: number | null }) => point.value !== null);
        
        if (validData.length === 0) {
            console.error('All S&P 500 data points were null.');
            return generateFallbackData(100, 5000, 15);
        }

        return validData;

    } catch (error) {
        console.error('Failed to fetch S&P 500 prices:', error);
        return generateFallbackData(100, 5000, 15);
    }
}


// Fetch daily time series for BTC from a public endpoint
async function getBtcPrices(): Promise<ChartDataPoint[]> {
    const url = `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=100&interval=daily`;
     try {
        const data = await fetchApiData(url);
        if (!data || !data.prices) {
            console.error('Invalid BTC data received');
            return generateFallbackData(100, 60000, 40);
        }
        return data.prices.map((item: any) => ({
            date: format(new Date(item[0]), 'yyyy-MM-dd'),
            value: item[1],
        }));

    } catch (error) {
        console.error('Failed to fetch BTC prices:', error);
        return generateFallbackData(100, 60000, 40);
    }
}


// Fetch commodity data (like Gold) from a reliable source
async function getGoldPrices(): Promise<ChartDataPoint[]> {
    const url = `https://api.nbp.pl/api/cenyzlota/last/100/?format=json`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Gold API request failed: ${response.statusText}`);
            return generateFallbackData(100, 2300, 10);
        }
        const data = await response.json();
        if (!data || !Array.isArray(data)) {
            console.error('Invalid gold price data received');
            return generateFallbackData(100, 2300, 10);
        }
        const PLN_TO_USD = 0.25;
        const GRAM_TO_OUNCE = 31.1035;
        return data.map((item: any) => ({
            date: item.data,
            value: item.cena * GRAM_TO_OUNCE * PLN_TO_USD,
        })).reverse();

    } catch (error) {
        console.error('Failed to fetch gold prices:', error);
        return generateFallbackData(100, 2300, 10);
    }
}


// Fetch news headlines from NewsAPI.org
export async function getNewsHeadlines(): Promise<NewsArticle[]> {
    if (!NEWS_API_KEY || NEWS_API_KEY === 'YOUR_API_KEY' || NEWS_API_KEY === '80bb488adbdb45e7af4654d43934018b') {
        console.warn("News API Key not configured or is a placeholder. Returning fallback data.");
        return fallbackNews;
    }
    const url = `${NEWS_API_BASE_URL}?q=finance%20OR%20market%20OR%20economy&language=en&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data.articles) {
        return fallbackNews;
    }
    return data.articles.map((article: any) => ({
        title: article.title,
        source: article.source,
        url: article.url
    }));
}

export const getBtcData = getBtcPrices;
export const getEquitiesData = getSP500Prices;
export const getGoldData = getGoldPrices;
