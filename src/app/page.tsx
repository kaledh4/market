import Header from '@/components/dashboard/header';
import MarketDirectionCard from '@/components/dashboard/market-direction-card';
import HistoricalTimeline from '@/components/dashboard/historical-timeline';
import RiskAssessmentCard from '@/components/dashboard/risk-assessment-card';
import InteractiveAnalysisCard from '@/components/dashboard/interactive-analysis-card';
import KeyMetricsTabs from '@/components/dashboard/key-metrics-tabs';
import { generateCryptoData, generateEquitiesData, generateM2Data, getHistoricalDirections } from '@/lib/data';
import { calculateBucketScore, aggregateGlobalScore, getDirectionFromG, calculateConfidence, analyzeM2Growth } from '@/lib/analysis';

export default async function DashboardPage() {
  // 1. Data Ingestion & Signal Calculation (Simulated)
  const cryptoData = generateCryptoData(60);
  const equitiesData = generateEquitiesData(60);
  const m2Data = generateM2Data(52 * 2); // 2 years of weekly data

  const cryptoScore = calculateBucketScore(cryptoData);
  const equitiesScore = calculateBucketScore(equitiesData);

  const { macroScore, m2Growth } = analyzeM2Growth(m2Data);
  const newsScore = -5; // Mock news score
  
  // 2. Aggregation
  const scoresByBucket = {
    equities: equitiesScore.score,
    crypto: cryptoScore.score,
  };
  const globalScore = aggregateGlobalScore(scoresByBucket, macroScore, newsScore);
  const direction = getDirectionFromG(globalScore);

  // 3. Confidence
  const historicalData = getHistoricalDirections();
  const averageVolatility = (cryptoScore.volatility + equitiesScore.volatility) / 2;
  const confidence = calculateConfidence(globalScore, averageVolatility, direction, historicalData);

  const marketData = {
    globalScore,
    direction,
    confidence,
    scores: {
      equities: equitiesScore,
      crypto: cryptoScore,
    },
    macroScore,
    newsScore,
  };

  const initialScoresForAI = {
    equitiesScore: equitiesScore.score,
    cryptoScore: cryptoScore.score,
    newsScore: newsScore,
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="lg:col-span-2 xl:col-span-1">
            <MarketDirectionCard 
              direction={marketData.direction} 
              confidence={marketData.confidence}
              globalScore={marketData.globalScore}
            />
          </div>

          <div className="lg:col-span-1 xl:col-span-3">
             <HistoricalTimeline data={historicalData} />
          </div>

          <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
            <KeyMetricsTabs 
              cryptoData={cryptoData}
              equitiesData={equitiesData}
              m2Data={m2Data}
            />
          </div>

          <div className="md:col-span-1 lg:col-span-2 xl:col-span-2">
             <RiskAssessmentCard 
                m2Growth={m2Growth}
                volatility={averageVolatility}
             />
          </div>

          <div className="md:col-span-1 lg:col-span-1 xl:col-span-2">
            <InteractiveAnalysisCard initialScores={initialScoresForAI} />
          </div>
        </div>
      </main>
    </div>
  );
}
