"use client";

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Newspaper, Loader2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getMarketSentiment } from '@/app/actions';
import type { AnalyzeMarketSentimentOutput } from "@/ai/flows/analyze-market-sentiment";
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

const sentimentConfig = {
    Positive: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
    Negative: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
    Neutral: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600',
};

const getSentimentLabel = (score: number) => {
    if (score > 0.3) return 'Positive';
    if (score < -0.3) return 'Negative';
    return 'Neutral';
}

const getSentimentIcon = (score: number) => {
    if (score > 0.3) return <TrendingUp className="h-5 w-5 text-green-500" />;
    if (score < -0.3) return <TrendingDown className="h-5 w-5 text-red-500" />;
    return <Minus className="h-5 w-5 text-gray-500" />;
}

export default function InteractiveAnalysisCard({ newsHeadlines }: { newsHeadlines: string[] }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AnalyzeMarketSentimentOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = () => {
    setError(null);
    setResult(null);
    startTransition(async () => {
      const response = await getMarketSentiment({
        newsHeadlines: newsHeadlines
      });
      if (response.success) {
        setResult(response.data);
      } else {
        setError(response.error);
      }
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>News Sentiment Analysis</span>
          <Newspaper className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
        <CardDescription>Analyze market sentiment from the latest financial news headlines.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 space-y-4">
        <ScrollArea className="h-40 w-full rounded-md border p-3 bg-secondary/30">
            <ul className="space-y-2">
                {newsHeadlines.map((headline, index) => (
                    <li key={index} className="text-xs text-muted-foreground">{headline}</li>
                ))}
            </ul>
        </ScrollArea>
       
        <Button onClick={handleAnalysis} disabled={isPending || newsHeadlines.length === 0} className="w-full">
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {newsHeadlines.length > 0 ? "Analyze Headlines" : "No Headlines Available"}
        </Button>

        {result && (
          <div className="p-4 rounded-lg bg-secondary/50 text-center space-y-3 flex-1">
             <p className="text-sm text-secondary-foreground flex items-center justify-center gap-2">
                Overall Sentiment: {getSentimentIcon(result.overallSentimentScore)}
             </p>
            <Badge className={`text-lg ${sentimentConfig[getSentimentLabel(result.overallSentimentScore)]}`}>
                {getSentimentLabel(result.overallSentimentScore)}
            </Badge>
            <div className="text-xs text-muted-foreground pt-2">
                <p>Score: <span className="font-bold">{result.overallSentimentScore.toFixed(2)}</span></p>
            </div>
            {result.sentimentBreakdown && Object.keys(result.sentimentBreakdown).length > 0 && (
                <div className="pt-2">
                    <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">Asset Breakdown</h4>
                    <div className="flex flex-wrap justify-center gap-2">
                        {Object.entries(result.sentimentBreakdown).map(([asset, score]) => (
                            <Badge key={asset} variant="outline" className={`font-semibold text-xs ${sentimentConfig[getSentimentLabel(score)]}`}>
                                {asset}: {score.toFixed(2)}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}
          </div>
        )}
        {error && <p className="text-sm text-destructive text-center">{error}</p>}
      </CardContent>
    </Card>
  );
}
