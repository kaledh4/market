import Header from '@/components/dashboard/header';
import MarketDirectionCard from '@/components/dashboard/market-direction-card';
import HistoricalTimeline from '@/components/dashboard/historical-timeline';
import RiskAssessmentCard from '@/components/dashboard/risk-assessment-card';
import { getHistoricalDirections } from '@/lib/data';
import { calculateBucketScore, aggregateGlobalScore, getDirectionFromG, calculateConfidence, analyzeM2Growth } from '@/lib/analysis';
import ScoreDetailsCard from '@/components/dashboard/score-details-card';
import { getBtcData, getEquitiesData, getGoldData, getM2Data, getNewsHeadlines } from '@/lib/api';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { getMarketAnalysis } from '@/ai/flows/get-market-analysis';
import { analyzeMarketSentiment } from '@/ai/flows/analyze-market-sentiment';
import KeyMetricsTabs from '@/components/dashboard/key-metrics-tabs';

export default async function DashboardPage() {
  // 1. Data Ingestion from Live APIs
  const [
    equitiesData,
    btcData,
    goldData,
    m2Data,
    newsArticles,
  ] = await Promise.all([
    getEquitiesData(),
    getBtcData(),
    getGoldData(),
    getM2Data(),
    getNewsHeadlines(),
  ]);

  const hasApiData = [equitiesData, btcData, goldData, m2Data].every(d => d.length > 0);

  if (!hasApiData) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>API Data Missing</AlertTitle>
                <AlertDescription>
                    Could not fetch live market data. The dashboard may be using fallback data. Please ensure your API keys in the `.env` file are correct and that you have not exceeded the API rate limits.
                </AlertDescription>
            </Alert>
        </main>
      </div>
    )
  }

  const newsHeadlines = newsArticles.map(a => a.title);
  
  const equitiesScore = calculateBucketScore(equitiesData, 'S&P 500');
  const cryptoScore = calculateBucketScore(btcData, 'Crypto');
  const goldScore = calculateBucketScore(goldData, 'Gold');
  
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

  // 4. AI Analysis
  const sentimentResult = await analyzeMarketSentiment({ newsHeadlines: newsHeadlines.slice(0, 5) });
  const marketAnalysis = await getMarketAnalysis({
    marketDirection: direction,
    globalScore: globalScore,
    scoresByBucket: {
      equities: equitiesScore,
      crypto: cryptoScore,
      gold: goldScore
    },
    macroScore: macroScore,
    m2Growth: m2Growth,
    averageVolatility: averageVolatility,
    newsHeadlines: newsHeadlines,
    newsSentiment: {
      score: sentimentResult.overallSentimentScore,
      label: sentimentResult.overallSentimentScore > 0.15 ? "Positive" : sentimentResult.overallSentimentScore < -0.15 ? "Negative" : "Neutral",
    }
  });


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
              equitiesData={equitiesData}
              btcData={btcData}
              goldData={goldData}
              m2Data={m2Data}
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
             <ScoreDetailsCard scores={marketData.scores} macroScore={marketData.macroScore} />
          </div>

          <div className="md-col-span-2 lg:col-span-3 xl:col-span-4">
             <RiskAssessmentCard 
                analysis={marketAnalysis.analysis}
                newsArticles={newsArticles}
             />
          </div>
        </div>
      </main>
    </div>
  );
}
