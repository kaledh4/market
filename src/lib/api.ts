import { ChartDataPoint, NewsArticle } from '@/lib/types';
import { subDays, format } from 'date-fns';
import fetch from 'node-fetch';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';
const AV_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'M8ZOZVG8QL2CSORH';

const NEWS_API_BASE_URL = 'https://newsapi.org/v2/everything';
const NEWS_API_KEY = process.env.NEWS_API_KEY || '80bb488adbdb45e7af4654d43934018b';

// --- FALLBACK DATA ---
const generateFallbackData = (days: number): ChartDataPoint[] => {
    return Array.from({ length: days }, (_, i) => ({
      date: format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd'),
      value: 100 + Math.sin(i / 20) * 20 + Math.random() * 10,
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
async function fetchApiData(url: string) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`API request failed: ${response.statusText} for URL: ${url}`);
      return null;
    }
    const data = await response.json();
    if (data['Error Message'] || data['Note']) {
      console.error('API call limit reached or error:', data['Error Message'] || data['Note']);
      return null;
    }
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

// Fetch daily time series from Alpha Vantage
async function getAlphaVantageTimeSeries(symbol: string): Promise<ChartDataPoint[]> {
    if (!AV_API_KEY || AV_API_KEY === 'YOUR_API_KEY' || AV_API_KEY === 'M8ZOZVG8QL2CSORH') { 
        console.warn("Alpha Vantage API Key not configured or is a placeholder. Returning fallback data.");
        return generateFallbackData(100);
    }
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${symbol}&outputsize=compact&apikey=${AV_API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data['Time Series (Daily)']) {
        return generateFallbackData(100);
    }

    const timeSeries = data['Time Series (Daily)'];
    return Object.entries(timeSeries)
        .map(([date, values]: [string, any]) => ({
        date,
        value: parseFloat(values['4. close']),
        }))
        .reverse();
}

// Fetch crypto time series from Alpha Vantage
async function getAlphaVantageCryptoTimeSeries(symbol: string): Promise<ChartDataPoint[]> {
    if (!AV_API_KEY || AV_API_KEY === 'YOUR_API_KEY' || AV_API_KEY === 'M8ZOZVG8QL2CSORH') {
        console.warn("Alpha Vantage API Key not configured or is a placeholder. Returning fallback data.");
        return generateFallbackData(100);
    }
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=DIGITAL_CURRENCY_DAILY&symbol=${symbol}&market=USD&apikey=${AV_API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data['Time Series (Digital Currency Daily)']) {
        return generateFallbackData(100);
    }

    const timeSeries = data['Time Series (Digital Currency Daily)'];
    return Object.entries(timeSeries)
        .map(([date, values]: [string, any]) => ({
            date,
            value: parseFloat(values['4a. close (USD)']),
        }))
        .reverse();
}

// Fetch commodity data (like Gold) from a reliable source
async function getGoldPrices(): Promise<ChartDataPoint[]> {
    // Using a reliable public endpoint for gold prices as AlphaVantage is inconsistent.
    const url = `https://api.nbp.pl/api/cenyzlota/last/100/?format=json`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Gold API request failed: ${response.statusText}`);
            return generateFallbackData(100);
        }
        const data = await response.json();
        if (!data || !Array.isArray(data)) {
            console.error('Invalid gold price data received');
            return generateFallbackData(100);
        }
        // This API returns price in PLN per gram. We'll convert to USD per ounce for a more standard metric.
        // Approx conversion: 1 gram = 0.0321507 troy ounces. 1 PLN = 0.25 USD.
        const PLN_TO_USD = 0.25;
        const GRAM_TO_OUNCE = 31.1035;
        return data.map((item: any) => ({
            date: item.data,
            value: item.cena * GRAM_TO_OUNCE * PLN_TO_USD,
        })).reverse();

    } catch (error) {
        console.error('Failed to fetch gold prices:', error);
        return generateFallbackData(100);
    }
}


// Fetch M2 Supply data from Alpha Vantage
async function getM2Supply(): Promise<ChartDataPoint[]> {
    if (!AV_API_KEY || AV_API_KEY === 'YOUR_API_KEY' || AV_API_KEY === 'M8ZOZVG8QL2CSORH') return generateFallbackData(104);
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=M2&interval=monthly&apikey=${AV_API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data.data) {
        return generateFallbackData(104);
    }
    return data.data.map((item: any) => ({
        date: item.date,
        value: parseFloat(item.value),
    })).reverse().slice(-104); // Last 2 years approx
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

export const getBtcData = (): Promise<ChartDataPoint[]> => getAlphaVantageCryptoTimeSeries('BTC');
export const getEquitiesData = (): Promise<ChartDataPoint[]> => getAlphaVantageTimeSeries('SPY');
export const getGoldData = (): Promise<ChartDataPoint[]> => getGoldPrices();
export const getM2Data = (): Promise<ChartDataPoint[]> => getM2Supply();
