import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { analyzeMarketSentiment } from '@/ai/flows/analyze-market-sentiment';
import { summarizeMarketRisks } from '@/ai/flows/summarize-market-risks';
import { ShieldAlert, TrendingUp, TrendingDown, Minus, ExternalLink } from 'lucide-react';
import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';
import { NewsArticle } from '@/lib/types';

type RiskAssessmentCardProps = {
    m2Growth: number;
    volatility: number;
    newsArticles: NewsArticle[];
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


async function RiskContent({ m2Growth, volatility, newsArticles }: RiskAssessmentCardProps) {
    const newsHeadlines = newsArticles.map(a => a.title);

    const [sentimentResult, riskSummary] = await Promise.all([
        analyzeMarketSentiment({ newsHeadlines: newsHeadlines.slice(0, 5) }),
        summarizeMarketRisks({
            newsHeadlines: newsHeadlines,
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
                <h4 className="font-semibold mb-2 text-sm">AI Risk Summary</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {riskSummary.risks}
                </p>
            </div>
            <div className="space-y-4">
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
                 <div>
                    <h4 className="font-semibold mb-2 text-sm">News Sources</h4>
                    <ul className="text-xs text-muted-foreground space-y-2">
                        {newsArticles.slice(0, 3).map((article, index) => (
                            <li key={index}>
                                <a href={article.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
                                    <ExternalLink className="h-3 w-3 shrink-0"/>
                                    <span className="truncate">{article.title} - <span className="font-semibold">{article.source}</span></span>
                                </a>
                            </li>
                        ))}
                    </ul>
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
