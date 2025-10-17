import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { NewsArticle } from '@/lib/types';

type RiskAssessmentCardProps = {
    analysis: string;
    newsArticles: NewsArticle[];
};

function RiskContent({ analysis, newsArticles }: RiskAssessmentCardProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
                <h4 className="font-semibold mb-2 text-sm">AI Market Analysis</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {analysis}
                </p>
            </div>
            <div className="space-y-4">
                 <div>
                    <h4 className="font-semibold mb-2 text-sm">Top News Sources</h4>
                    <ul className="text-xs text-muted-foreground space-y-2">
                        {newsArticles.slice(0, 5).map((article, index) => (
                            <li key={index}>
                                <a href={article.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-primary transition-colors">
                                    <ExternalLink className="h-3 w-3 shrink-0"/>
                                    <span className="truncate">{article.title} - <span className="font-semibold">{article.source.name}</span></span>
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
                    <span>AI-Powered Market Analysis</span>
                    <ShieldAlert className="h-5 w-5 text-muted-foreground" />
                </CardTitle>
                <CardDescription>A unified summary of quantitative signals, macro indicators, and news sentiment.</CardDescription>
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
