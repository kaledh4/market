import { ChartDataPoint } from '@/lib/types';
import fetch from 'node-fetch';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';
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

// Fetch crypto time series from Alpha Vantage
async function getAlphaVantageCryptoTimeSeries(symbol: string): Promise<ChartDataPoint[]> {
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=DIGITAL_CURRENCY_DAILY&symbol=${symbol}&market=USD&apikey=${API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data['Time Series (Digital Currency Daily)']) {
        return [];
    }

    const timeSeries = data['Time Series (Digital Currency Daily)'];
    return Object.entries(timeSeries)
        .map(([date, values]: [string, any]) => ({
            date,
            value: parseFloat(values['4a. close (USD)']),
        }))
        .reverse();
}

// Fetch commodity data (like Gold) from Alpha Vantage
async function getAlphaVantageCommodity(commodity: 'GOLD' | 'SILVER' | 'PLATINUM' | 'PALLADIUM', interval: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<ChartDataPoint[]> {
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

// Fetch M2 Supply data from Alpha Vantage
async function getM2Supply(): Promise<ChartDataPoint[]> {
    const url = `${ALPHA_VANTAGE_BASE_URL}?function=MONEY_SUPPLY&interval=monthly&datatype=json&symbol=M2&apikey=${API_KEY}`;
    const data = await fetchApiData(url);
    if (!data || !data.data) {
        return [];
    }
    return data.data.map((item: any) => ({
        date: item.date,
        value: parseFloat(item.value),
    })).reverse().slice(-104); // Last 2 years approx
}


export const getBtcData = (days: number): Promise<ChartDataPoint[]> => getAlphaVantageCryptoTimeSeries('BTC');
export const getEthData = (days: number): Promise<ChartDataPoint[]> => getAlphaVantageCryptoTimeSeries('ETH');
export const getEquitiesData = (): Promise<ChartDataPoint[]> => getAlphaVantageTimeSeries('SPY');
export const getGoldData = (): Promise<ChartDataPoint[]> => getAlphaVantageCommodity('GOLD');
export const getM2Data = (): Promise<ChartDataPoint[]> => getM2Supply();
