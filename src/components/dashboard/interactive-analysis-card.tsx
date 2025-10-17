"use client";

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal, Loader2 } from 'lucide-react';
import { getAdjustedM2Impact } from '@/app/actions';
import type { AdjustM2GrowthImpactOutput } from "@/ai/flows/adjust-m2-growth-impact";
import { Badge } from '../ui/badge';


const directionConfig = {
  Bullish: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  Bearish: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
  Sideways: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600',
};

type InitialScoresForAI = {
    equitiesScore: number;
    cryptoScore: number;
}


export default function InteractiveAnalysisCard({ initialScores }: { initialScores: InitialScoresForAI }) {
  const [m2Adjustment, setM2Adjustment] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AdjustM2GrowthImpactOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysis = () => {
    setError(null);
    setResult(null);
    startTransition(async () => {
      const response = await getAdjustedM2Impact({
        m2GrowthAdjustment: m2Adjustment,
        ...initialScores
      });
      if (response.success) {
        setResult(response.data);
      } else {
        setError(response.error);
      }
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Interactive Analysis</span>
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
        <CardDescription>&quot;What-if&quot; scenario for M2 growth impact on the market.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label htmlFor="m2-slider" className="text-sm font-medium">
            M2 Growth Adjustment: <span className="font-bold text-primary">{m2Adjustment.toFixed(1)}%</span>
          </label>
          <Slider
            id="m2-slider"
            min={-5}
            max={5}
            step={0.1}
            value={[m2Adjustment]}
            onValueChange={(value) => setM2Adjustment(value[0])}
            className="mt-2"
            disabled={isPending}
          />
        </div>
        <Button onClick={handleAnalysis} disabled={isPending} className="w-full">
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Analyze Impact
        </Button>
        {result && (
          <div className="p-4 rounded-lg bg-secondary/50 text-center space-y-2">
            <p className="text-sm text-secondary-foreground">Predicted Outcome:</p>
            <Badge className={`text-lg ${directionConfig[result.marketDirection as keyof typeof directionConfig]}`}>{result.marketDirection}</Badge>
            <div className="text-xs text-muted-foreground grid grid-cols-2 gap-2 pt-2">
                <p>Score: <span className="font-bold">{result.adjustedGlobalScore.toFixed(2)}</span></p>
                <p>Confidence: <span className="font-bold">{result.confidence.toFixed(1)}%</span></p>
            </div>
          </div>
        )}
        {error && <p className="text-sm text-destructive text-center">{error}</p>}
      </CardContent>
    </Card>
  );
}
