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
    let trend = trendFactor * (1 + Math.sin(i / 20) * 0.5); // Add some cyclicality
    currentValue += trend + noise;
    if (currentValue < 0) currentValue = initialValue * 0.1; // Prevent going to zero
  }
  return data;
};

export const generateBtcData = (days: number): ChartDataPoint[] => {
  return generateTimeSeries(days, 65000, 30, 1500); // High volatility, moderate trend
};

export const generateEthData = (days: number): ChartDataPoint[] => {
  return generateTimeSeries(days, 3500, 5, 150); // Lower price, correlated but different vol
};

export const generateEquitiesData = (days: number): ChartDataPoint[] => {
  return generateTimeSeries(days, 5100, 3, 40); // Slower, steady trend
};

export const generateGoldData = (days: number): ChartDataPoint[] => {
    return generateTimeSeries(days, 2300, -0.5, 20); // Generally low volatility, slight downward trend
};

export const generateM2Data = (weeks: number): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  let currentValue = 21000; // Starting value in billions
  const trendFactor = -1.5;
  const volatility = 25;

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
