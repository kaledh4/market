import { ChartDataPoint, HistoricalData, MarketDirection } from "@/lib/types";
import { subDays, format, subMonths, subWeeks } from 'date-fns';

// Simulates generating time-series data with some trend and noise.
const generateTimeSeries = (
  days: number,
  initialValue: number,
  trendFactor: number,
  volatility: number
): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  let currentValue = initialValue;

  for (let i = 0; i < days; i++) {
    const date = subDays(new Date(), days - 1 - i);
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      value: currentValue,
    });
    
    const noise = (Math.random() - 0.5) * volatility;
    currentValue += trendFactor + noise;
    if (currentValue < 0) currentValue = 0;
  }
  return data;
};

export const generateCryptoData = (days: number): ChartDataPoint[] => {
  return generateTimeSeries(days, 45000, 15, 1200); // Bullish trend with high volatility
};

export const generateEquitiesData = (days: number): ChartDataPoint[] => {
  return generateTimeSeries(days, 4500, 5, 50); // Slower, steady trend
};

export const generateM2Data = (weeks: number): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  let currentValue = 19000; // Starting value in billions
  const trendFactor = 2;
  const volatility = 30;

  for (let i = 0; i < weeks; i++) {
    const date = subWeeks(new Date(), weeks - 1 - i);
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      value: currentValue,
    });
    
    const noise = (Math.random() - 0.5) * volatility;
    currentValue += trendFactor + noise;
  }
  return data;
};

export const getHistoricalDirections = (): HistoricalData[] => {
  const directions: MarketDirection[] = ["Bullish", "Bullish", "Sideways", "Bearish", "Sideways", "Bullish"];
  return directions.map((direction, i) => {
    const date = subMonths(new Date(), 5-i);
    return {
      date: format(date, 'MMM yyyy'),
      direction,
    };
  });
};
