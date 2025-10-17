import Header from '@/components/dashboard/header';
import MarketDirectionCard from '@/components/dashboard/market-direction-card';
import HistoricalTimeline from '@/components/dashboard/historical-timeline';
import RiskAssessmentCard from '@/components/dashboard/risk-assessment-card';
import InteractiveAnalysisCard from '@/components/dashboard/interactive-analysis-card';
import { getHistoricalDirections } from '@/lib/data';
import { calculateBucketScore, aggregateGlobalScore, getDirectionFromG, calculateConfidence, analyzeM2Growth } from '@/lib/analysis';
import ScoreDetailsCard from '@/components/dashboard/score-details-card';
import { getBtcData, getEquitiesData, getGoldData, getM2Data, getNewsHeadlines } from '@/lib/api';

export default async function DashboardPage() {
  // 1. Data Ingestion from Live APIs
  const [
    equitiesData,
    btcData,
    goldData,
    m2Data,
    newsHeadlines,
  ] = await Promise.all([
    getEquitiesData(),
    getBtcData(60),
    getGoldData(),
    getM2Data(),
    getNewsHeadlines(),
  ]);

  const equitiesScore = calculateBucketScore(equitiesData, 'S&P 500');
  const btcScore = calculateBucketScore(btcData, 'BTC');
  const goldScore = calculateBucketScore(goldData, 'Gold');
  
  const cryptoScore = {
    ...btcScore,
    name: 'Crypto',
    score: btcScore.score,
    volatility: btcScore.volatility,
  };

  const { macroScore, m2Growth } = analyzeM2Growth(m2Data);
  
  // 2. Aggregation
  const scoresByBucket = {
    equities: equitiesScore.score,
    crypto: cryptoScore.score,
    gold: goldScore.score,
  };
  const globalScore = aggregateGlobalScore(scoresByBucket, macroScore);
  const direction = getDirectionFromG(globalScore);

  // 3. Confidence
  const historicalData = getHistoricalDirections();
  const averageVolatility = (equitiesScore.volatility + cryptoScore.volatility + goldScore.volatility) / 3;
  const confidence = calculateConfidence(globalScore, averageVolatility, direction, historicalData);

  const marketData = {
    globalScore,
    direction,
    confidence,
    scores: {
      equities: equitiesScore,
      crypto: cryptoScore,
      gold: goldScore,
    },
    macroScore,
  };

  const initialScoresForAI = {
    equitiesScore: equitiesScore.score,
    cryptoScore: cryptoScore.score,
    goldScore: goldScore.score,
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
             <ScoreDetailsCard scores={marketData.scores} macroScore={marketData.macroScore} />
          </div>

          <div className="md:col-span-1 lg:col-span-2 xl:col-span-2">
             <RiskAssessmentCard 
                m2Growth={m2Growth}
                volatility={averageVolatility}
                newsHeadlines={newsHeadlines}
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
