import { BucketScore, ChartDataPoint, HistoricalData, MarketDirection } from "./types";

// Helper for Exponential Moving Average
const calculateEma = (data: number[], period: number): number[] => {
  if (data.length < period) return [];
  const k = 2 / (period + 1);
  const emaArray = [data[0]];
  for (let i = 1; i < data.length; i++) {
    emaArray.push(data[i] * k + emaArray[i - 1] * (1 - k));
  }
  return emaArray;
};

// Helper for Relative Strength Index
const calculateRsi = (data: number[], period = 14): number => {
  if (data.length < period + 1) return 50;
  const series = data.slice(data.length - (period + 1));
  let gains = 0;
  let losses = 0;

  for (let i = 1; i < series.length; i++) {
    const delta = series[i] - series[i - 1];
    if (delta > 0) {
      gains += delta;
    } else {
      losses -= delta;
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

// Helper for Volatility (standard deviation of returns)
const calculateVolatility = (data: number[], window = 30): number => {
  if (data.length < window) return 0;
  const series = data.slice(-window);
  const returns: number[] = [];
  for (let i = 1; i < series.length; i++) {
    returns.push((series[i] - series[i-1]) / series[i-1]);
  }
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  
  return stdDev * Math.sqrt(252) * 100; // Annualized volatility in percent
};

/**
 * Calculates trend, momentum, volatility, and an overall score for a given asset class.
 */
export function calculateBucketScore(data: ChartDataPoint[], name: string): BucketScore {
  const prices = data.map(p => p.value);
  const lastPrice = prices.length > 0 ? prices[prices.length - 1] : 0;

  if (prices.length < 50) {
    return { name, trend: 0, momentum: 0, volatility: 0, score: 0, details: "Not enough data", latestPrice: lastPrice };
  }

  const ema20 = calculateEma(prices, 20).pop()!;
  const ema50 = calculateEma(prices, 50).pop()!;
  
  // Trend Score
  const isGoldenCross = ema20 > ema50;
  const trendDistPct = ((ema20 - ema50) / lastPrice) * 100;
  const trendComponent = Math.tanh(trendDistPct / 5.0) * 100;

  // Momentum Score
  const rsiVal = calculateRsi(prices, 14);
  const rsiComponent = (rsiVal - 50) / 25 * 100; // Scaled more aggressively

  // Volatility Penalty
  const volatility = calculateVolatility(prices, 30);
  const volPenalty = Math.min(100, volatility * 2.5);

  const score = 0.5 * trendComponent + 0.3 * rsiComponent - 0.2 * volPenalty;
  
  const trendDescription = isGoldenCross ? `Golden Cross (EMA20 > EMA50)` : `Death Cross (EMA20 < EMA50)`;
  const momentumDescription = rsiVal > 70 ? `Overbought (RSI: ${rsiVal.toFixed(1)})` : rsiVal < 30 ? `Oversold (RSI: ${rsiVal.toFixed(1)})` : `Neutral (RSI: ${rsiVal.toFixed(1)})`;

  return {
    name,
    trend: trendComponent,
    momentum: rsiComponent,
    volatility,
    score: Math.max(-100, Math.min(100, score)),
    details: `${trendDescription}, ${momentumDescription}`,
    latestPrice: lastPrice,
  };
}

/**
 * Aggregates bucket scores into a global market score.
 */
export function aggregateGlobalScore(
  scoresByBucket: { [key: string]: number },
  averageVolatility: number,
): number {
  const weights = { equities: 0.5, crypto: 0.3, gold: 0.2 };
  let assetScore = 0;
  for (const key in scoresByBucket) {
    assetScore += (weights[key as keyof typeof weights] || 0) * scoresByBucket[key];
  }

  // Volatility acts as a macro risk indicator. Higher volatility pushes the score down.
  const riskScore = -1 * Math.min(100, averageVolatility * 1.5);
  
  const total = 0.8 * assetScore + 0.2 * riskScore;
  return total;
}

/**
 * Determines market direction from the global score.
 */
export function getDirectionFromG(G: number, threshold = 20): MarketDirection {
  if (G >= threshold) return "Bullish";
  if (G <= -threshold) return "Bearish";
  return "Sideways";
}

/**
 * Calculates confidence based on score magnitude, volatility, and historical agreement.
 */
export function calculateConfidence(
  G: number,
  volatility_avg: number,
  currentDirection: MarketDirection,
  history: HistoricalData[]
): number {
  const base = Math.min(90, Math.abs(G) * 2.2);
  const vol_factor = Math.max(0.1, 1 - volatility_avg / 150.0);

  const agreementCount = history.filter(h => h.direction === currentDirection).length;
  const history_agreement = agreementCount / history.length;
  
  const conf = base * vol_factor * (0.5 + 0.5 * history_agreement);
  return Math.min(100, Math.max(0, conf));
}


/**
 * Analyzes M2 growth to produce a macro score.
 */
export function analyzeM2Growth(m2Data: ChartDataPoint[]) {
    if (m2Data.length < 13) { // Need at least 12 months for YoY
        return { macroScore: 0, m2Growth: 0 };
    }
    // Find value from ~1 year ago
    const latest = m2Data[m2Data.length - 1].value;
    const prevYear = m2Data.length > 12 ? m2Data[m2Data.length - 13].value : m2Data[0].value;

    const m2Growth = ((latest - prevYear) / prevYear) * 100; // Year-over-year growth
    const macroScore = Math.max(-100, Math.min(100, m2Growth * 10));

    return { macroScore, m2Growth };
}

export function addIndicatorsToData(data: ChartDataPoint[]): ChartDataPoint[] {
    if (!data || data.length === 0) return [];
    const prices = data.map(d => d.value);
    if (prices.length < 50) return data;

    const ema20 = calculateEma(prices, 20);
    const ema50 = calculateEma(prices, 50);

    return data.map((d, i) => ({
        ...d,
        ema20: ema20[i],
        ema50: ema50[i],
    }));
}
