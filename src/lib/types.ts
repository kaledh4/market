export type MarketDirection = "Bullish" | "Bearish" | "Sideways";

export type BucketScore = {
  trend: number;
  momentum: number;
  volatility: number;
  score: number;
};

export type InitialScores = {
  equitiesScore: number;
  cryptoScore: number;
  newsScore: number;
}

export type HistoricalData = {
  date: string;
  direction: MarketDirection;
};

export type ChartDataPoint = {
  date: string;
  value: number;
  ema20?: number;
  ema50?: number;
};
