import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { analyzeMarketSentiment } from '@/ai/flows/analyze-market-sentiment';
import { summarizeMarketRisks } from '@/ai/flows/summarize-market-risks';
import { ShieldAlert, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';

type RiskAssessmentCardProps = {
    m2Growth: number;
    volatility: number;
    newsHeadlines: string[];
};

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
    if (score > 0.3) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (score < -0.3) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
}


async function RiskContent({ m2Growth, volatility, newsHeadlines }: RiskAssessmentCardProps) {
    const safeHeadlines = newsHeadlines.length > 0 ? newsHeadlines : [
        "Fed signals potential rate hikes amid inflation fears.",
        "Tech stocks rally on strong earnings reports.",
        "Geopolitical tensions rise in Eastern Europe, impacting energy prices.",
        "Crypto market sees massive sell-off as regulatory concerns mount.",
    ];

    const [sentimentResult, riskSummary] = await Promise.all([
        analyzeMarketSentiment({ newsHeadlines: safeHeadlines.slice(0, 5) }),
        summarizeMarketRisks({
            newsHeadlines: safeHeadlines,
            m2Growth: m2Growth,
            volatility: volatility,
        })
    ]);

    const sentimentScore = sentimentResult.overallSentimentScore;
    const sentimentLabel = getSentimentLabel(sentimentScore);
    const sentimentIcon = getSentimentIcon(sentimentScore);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
                <h4 className="font-semibold mb-2 text-sm">Risk Summary</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {riskSummary.risks}
                </p>
            </div>
            <div className="p-4 rounded-lg bg-secondary/30 text-center space-y-3">
                <h4 className="font-semibold text-sm mb-2 text-secondary-foreground flex items-center justify-center gap-2">
                    News Sentiment {sentimentIcon}
                </h4>
                <Badge className={`text-lg ${sentimentConfig[sentimentLabel]}`}>
                    {sentimentLabel}
                </Badge>
                <div className="text-xs text-muted-foreground pt-2">
                    <p>Score: <span className="font-bold">{sentimentScore.toFixed(2)}</span></p>
                </div>
            </div>
        </div>
    );
}


export default function RiskAssessmentCard(props: RiskAssessmentCardProps) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>AI-Powered Risk Assessment</span>
                    <ShieldAlert className="h-5 w-5 text-muted-foreground" />
                </CardTitle>
                <CardDescription>Generated summary of top market risks, informed by real-time news sentiment.</CardDescription>
            </CardHeader>
            <CardContent>
                <React.Suspense fallback={<div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>}>
                    <RiskContent {...props} />
                </React.Suspense>
            </CardContent>
        </Card>
    );
}
