"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MarketDirection } from '@/lib/types';
import { TrendingUp, TrendingDown, Minus, Gauge } from 'lucide-react';
import GaugeChart from './gauge-chart';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import { Info } from 'lucide-react';

type MarketDirectionCardProps = {
  direction: MarketDirection;
  confidence: number;
  globalScore: number;
};

const directionConfig = {
  Bullish: {
    icon: <TrendingUp className="h-6 w-6 text-green-500" />,
    badgeClass: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
    text: 'text-green-500',
  },
  Bearish: {
    icon: <TrendingDown className="h-6 w-6 text-red-500" />,
    badgeClass: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
    text: 'text-red-500',
  },
  Sideways: {
    icon: <Minus className="h-6 w-6 text-gray-500" />,
    badgeClass: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600',
    text: 'text-gray-500',
  },
};

export default function MarketDirectionCard({ direction, confidence, globalScore }: MarketDirectionCardProps) {
  const config = directionConfig[direction];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Market Direction</span>
          {config.icon}
        </CardTitle>
        <CardDescription>Aggregated signal from all market data.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center flex-1 gap-4 text-center">
        <Badge className={`px-6 py-2 text-2xl font-bold ${config.badgeClass}`}>{direction}</Badge>
        <div className="w-full h-40">
           <GaugeChart value={confidence} />
        </div>
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          Global Score: <span className={`font-bold ${config.text}`}>{globalScore.toFixed(2)}</span>
          <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Info className="h-4 w-4 cursor-pointer" />
                </TooltipTrigger>
                <TooltipContent>
                    <p className='max-w-xs'>A weighted score from -100 (Bearish) to 100 (Bullish) based on asset trends, momentum, and market risk.</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}
