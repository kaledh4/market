import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { summarizeMarketRisks } from '@/ai/flows/summarize-market-risks';
import { ShieldAlert } from 'lucide-react';
import React from 'react';
import { Skeleton } from '../ui/skeleton';

type RiskAssessmentCardProps = {
    m2Growth: number;
    volatility: number;
    newsHeadlines: string[];
};

async function RiskContent({ m2Growth, volatility, newsHeadlines }: RiskAssessmentCardProps) {
    const riskSummary = await summarizeMarketRisks({
        newsHeadlines: newsHeadlines.length > 0 ? newsHeadlines : [
            "Fed signals potential rate hikes amid inflation fears.",
            "Tech stocks rally on strong earnings reports.",
            "Geopolitical tensions rise in Eastern Europe, impacting energy prices.",
            "Crypto market sees massive sell-off as regulatory concerns mount.",
        ],
        m2Growth: m2Growth,
        volatility: volatility,
    });

    return (
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {riskSummary.risks}
        </p>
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
                <CardDescription>Generated summary of top market risks from news and macro data.</CardDescription>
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
