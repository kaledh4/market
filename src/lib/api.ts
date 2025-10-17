import { ChartDataPoint } from '@/lib/types';
import fetch from 'node-fetch';
import { format } from 'date-fns';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';
const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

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
    return data;
  } catch (error) {
    console.error('Failed to fetch from API:', error);
    return null;
  }
}

// Fetch daily time series from Alpha Vantage
async function getAlphaVantageTimeSeries(symbol: string): Promise<ChartDataPoint[]> {
  const url = `${ALPHA_VANTAGE_BASE_URL}?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${symbol}&outputsize=compact&apikey=${API_KEY}`;
  const data = await fetchApiData(url);
  if (!data || !data['Time Series (Daily)']) {
    return [];
  }

  const timeSeries = data['Time Series (Daily)'];
  return Object.entries(timeSeries)
    .map(([date, values]: [string, any]) => ({
      date,
      value: parseFloat(values['4. close']),
    }))
    .reverse(); // Reverse to have dates in ascending order
}

// Fetch commodity data (like Gold) from Alpha Vantage
async function getAlphaVantageCommodity(commodity: string, interval: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<ChartDataPoint[]> {
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=${commodity}&interval=${interval}&apikey=${API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data.data) {
        return [];
    }

    return data.data.map((item: any) => ({
        date: item.date,
        value: parseFloat(item.value),
    })).reverse();
}

// Fetch historical market data for a coin from CoinGecko
async function getCoinGeckoTimeSeries(coinId: string, days: number): Promise<ChartDataPoint[]> {
  const url = `${COINGECKO_BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=daily`;
  const data = await fetchApiData(url);
  if (!data || !data.prices) {
    return [];
  }
  return data.prices.map((item: [number, number]) => ({
    date: format(new Date(item[0]), 'yyyy-MM-dd'),
    value: item[1],
  }));
}

// Fetch M2 Supply data from Alpha Vantage
async function getM2Supply(): Promise<ChartDataPoint[]> {
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=M2&interval=monthly&apikey=${API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data.data) {
        return [];
    }
    return data.data.map((item: any) => ({
        date: item.date,
        value: parseFloat(item.value),
    })).reverse().slice(-104); // Last 2 years approx
}


export const getBtcData = (days: number): Promise<ChartDataPoint[]> => getCoinGeckoTimeSeries('bitcoin', days);
export const getEthData = (days: number): Promise<ChartDataPoint[]> => getCoinGeckoTimeSeries('ethereum', days);
export const getEquitiesData = (): Promise<ChartDataPoint[]> => getAlphaVantageTimeSeries('SPY');
export const getGoldData = (): Promise<ChartDataPoint[]> => getAlphaVantageCommodity('GOLD');
export const getM2Data = (): Promise<ChartDataPoint[]> => getM2Supply();
