import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BucketScore } from '@/lib/types';
import { Activity, Zap } from 'lucide-react';
import { Progress } from '../ui/progress';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"

type ScoreDetailsCardProps = {
    scores: {
        equities: BucketScore;
        crypto: BucketScore;
        gold: BucketScore;
    },
    averageVolatility: number;
}

const ScoreBar = ({ score, label, tooltip }: { score: number, label: string, tooltip: string }) => {
    const isNegative = score < 0;
    const absScore = Math.abs(score);
    const colorClass = score > 20 ? "bg-green-500" : score < -20 ? "bg-red-500" : "bg-yellow-500";

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="w-full">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-muted-foreground">{label}</span>
                            <span className={`text-xs font-bold ${isNegative ? 'text-red-500' : 'text-green-500'}`}>{score.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-1/2 ${isNegative ? 'order-1 text-right' : 'order-2 text-left'}`}>
                                <Progress value={absScore} indicatorClassName={colorClass} />
                            </div>
                            <div className={`w-1/2 ${isNegative ? 'order-2' : 'order-1'}`}></div>
                        </div>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{tooltip}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>

    )
}

export default function ScoreDetailsCard({ scores, averageVolatility }: ScoreDetailsCardProps) {
    const scoreItems = [scores.equities, scores.crypto, scores.gold];
    const riskScore = -1 * Math.min(100, averageVolatility * 1.5);
    
    const formatPrice = (price: number) => {
        return price.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: price > 1 ? 2 : 4,
            maximumFractionDigits: price > 1 ? 2 : 4,
        });
    }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Score Details</span>
          <Activity className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
        <CardDescription>Breakdown of how each signal contributes to the global score.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {scoreItems.map(item => (
                <div key={item.name} className="p-4 rounded-lg bg-secondary/30 flex flex-col">
                    <div className='flex justify-between items-baseline mb-2'>
                        <h4 className="font-semibold text-sm">{item.name}</h4>
                        <p className="font-bold text-lg">{formatPrice(item.latestPrice)}</p>
                    </div>
                    <div className="space-y-3 flex-grow">
                       <ScoreBar score={item.trend} label="Trend" tooltip={`Based on EMA(20) vs EMA(50). Current state: ${item.details.split(',')[0]}`} />
                       <ScoreBar score={item.momentum} label="Momentum" tooltip={`Based on RSI(14). Current state: ${item.details.split(',')[1]}`} />
                       <ScoreBar score={-item.volatility / 4} label="Volatility" tooltip={`Annualized volatility: ${item.volatility.toFixed(1)}%. High volatility has a negative impact.`} />
                    </div>
                    <div className="mt-4 pt-3 border-t border-border/50 flex justify-between items-center">
                        <span className="text-xs font-bold">Signal Score</span>
                        <span className={`text-sm font-bold ${item.score > 10 ? 'text-green-400' : item.score < -10 ? 'text-red-400' : ''}`}>{item.score.toFixed(1)}</span>
                    </div>
                </div>
            ))}
             <div className="p-4 rounded-lg bg-secondary/30 flex flex-col">
                <div className="flex justify-between items-baseline mb-2">
                    <h4 className="font-semibold text-sm">Market Risk</h4>
                    <Zap className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="space-y-3 flex-grow">
                    <ScoreBar score={riskScore} label="Volatility" tooltip={`Impact of market-wide volatility (${averageVolatility.toFixed(1)}%). Higher vol increases risk.`} />
                </div>
                <div className="mt-4 pt-3 border-t border-border/50 flex justify-between items-center">
                        <span className="text-xs font-bold">Signal Score</span>
                        <span className={`text-sm font-bold ${riskScore > 10 ? 'text-green-400' : riskScore < -10 ? 'text-red-400' : ''}`}>{riskScore.toFixed(1)}</span>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
