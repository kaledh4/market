import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HistoricalData, MarketDirection } from '@/lib/types';
import { CalendarDays } from 'lucide-react';

const directionConfig = {
  Bullish: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700',
  Bearish: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700',
  Sideways: 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600',
};

type HistoricalTimelineProps = {
  data: HistoricalData[];
};

export default function HistoricalTimeline({ data }: HistoricalTimelineProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Historical Analysis</span>
          <CalendarDays className="h-5 w-5 text-muted-foreground" />
        </CardTitle>
        <CardDescription>Directional calls from previous months to gauge consistency.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3 items-center">
          {data.map(({ date, direction }) => (
            <div key={date} className="flex flex-col items-center gap-1">
              <Badge variant="outline" className={`font-semibold ${directionConfig[direction]}`}>{direction}</Badge>
              <span className="text-xs text-muted-foreground">{date}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
