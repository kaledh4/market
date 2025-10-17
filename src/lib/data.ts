import { ChartDataPoint, HistoricalData, MarketDirection } from "@/lib/types";
import { subDays, format, subMonths, subWeeks } from 'date-fns';

// This file is now only used for generating historical data for confidence calculation.
// All live data fetching has been moved to lib/api.ts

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
