import Header from '@/components/dashboard/header';
import MarketDirectionCard from '@/components/dashboard/market-direction-card';
import HistoricalTimeline from '@/components/dashboard/historical-timeline';
import RiskAssessmentCard from '@/components/dashboard/risk-assessment-card';
import { getHistoricalDirections } from '@/lib/data';
import { calculateBucketScore, aggregateGlobalScore, getDirectionFromG, calculateConfidence } from '@/lib/analysis';
import ScoreDetailsCard from '@/components/dashboard/score-details-card';
import { getBtcData, getEquitiesData, getGoldData, getNewsHeadlines } from '@/lib/api';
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
    newsArticles,
  ] = await Promise.all([
    getEquitiesData(),
    getBtcData(),
    getGoldData(),
    getNewsHeadlines(),
  ]);

  const hasApiData = [equitiesData, btcData, goldData].every(d => d.length > 0);

  if (!hasApiData) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
            <Alert variant="destructive" className="max-w-lg">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>API Data Unavailable</AlertTitle>
                <AlertDescription>
                    Could not fetch live market data. The dashboard might be displaying fallback data. This can happen if public APIs are temporarily down or rate limits are exceeded. Please try again later.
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
  
  // 2. Aggregation
  const scoresByBucket = {
    equities: equitiesScore.score,
    crypto: cryptoScore.score,
    gold: goldScore.score,
  };
  const averageVolatility = (equitiesScore.volatility + cryptoScore.volatility + goldScore.volatility) / 3;
  const globalScore = aggregateGlobalScore(scoresByBucket, averageVolatility);
  const direction = getDirectionFromG(globalScore);

  // 3. Confidence
  const historicalData = getHistoricalDirections();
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
    averageVolatility,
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
    // Note: m2Growth is no longer used, passing volatility instead
    m2Growth: 0, 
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
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3 xl:col-span-4">
             <ScoreDetailsCard scores={marketData.scores} averageVolatility={marketData.averageVolatility} />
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
