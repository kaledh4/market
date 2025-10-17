export type MarketDirection = "Bullish" | "Bearish" | "Sideways";

export type BucketScore = {
  name: string;
  trend: number;
  momentum: number;
  volatility: number;
  score: number;
  details: string;
  latestPrice: number;
};

export type InitialScores = {
  equitiesScore: number;
  cryptoScore: number;
  goldScore: number;
};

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

export type NewsArticle = {
  title: string;
  source: { name: string };
  url: string;
};
