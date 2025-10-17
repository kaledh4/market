"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChartDataPoint } from '@/lib/types';
import { addIndicatorsToData } from '@/lib/analysis';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Landmark, Coins, Activity, Briefcase, Bitcoin, CircleDollarSign } from 'lucide-react';

type KeyMetricsTabsProps = {
  equitiesData: ChartDataPoint[];
  btcData: ChartDataPoint[];
  ethData: ChartDataPoint[];
  goldData: ChartDataPoint[];
  m2Data: ChartDataPoint[];
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col space-y-1">
            <span className="text-[0.7rem] uppercase text-muted-foreground">Date</span>
            <span className="font-bold">{label}</span>
          </div>
          {payload.map((pld: any, index: number) => (
             <div key={index} className="flex flex-col space-y-1">
                <span className="text-[0.7rem] uppercase text-muted-foreground" style={{color: pld.color}}>{pld.name}</span>
                <span className="font-bold">
                    {pld.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const MarketChart = ({ data }: { data: ChartDataPoint[] }) => {
  const chartDataWithIndicators = addIndicatorsToData(data);
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartDataWithIndicators}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => typeof value === 'number' ? value.toLocaleString() : ''} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{fontSize: "12px"}}/>
        <Area type="monotone" dataKey="value" name="Price" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.1)" strokeWidth={2} />
        <Area type="monotone" dataKey="ema20" name="EMA 20" stroke="hsl(var(--accent))" fill="transparent" strokeWidth={1.5} dot={false} />
        <Area type="monotone" dataKey="ema50" name="EMA 50" stroke="hsl(var(--secondary-foreground))" fill="transparent" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
};


export default function KeyMetricsTabs({ equitiesData, btcData, ethData, goldData, m2Data }: KeyMetricsTabsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Key Metrics</CardTitle>
        <CardDescription>Time-series analysis of major asset classes and economic indicators.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="equities">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="equities"><Landmark className="h-4 w-4 mr-2"/>S&P 500</TabsTrigger>
            <TabsTrigger value="btc"><Bitcoin className="h-4 w-4 mr-2"/>BTC</TabsTrigger>
            <TabsTrigger value="eth"><CircleDollarSign className="h-4 w-4 mr-2"/>ETH</TabsTrigger>
            <TabsTrigger value="gold"><Briefcase className="h-4 w-4 mr-2"/>Gold</TabsTrigger>
            <TabsTrigger value="m2"><Activity className="h-4 w-4 mr-2"/>M2 Growth</TabsTrigger>
          </TabsList>
          <TabsContent value="equities" className="mt-4">
            <MarketChart data={equitiesData} />
          </TabsContent>
          <TabsContent value="btc" className="mt-4">
             <MarketChart data={btcData} />
          </TabsContent>
          <TabsContent value="eth" className="mt-4">
             <MarketChart data={ethData} />
          </TabsContent>
          <TabsContent value="gold" className="mt-4">
             <MarketChart data={goldData} />
          </TabsContent>
          <TabsContent value="m2" className="mt-4">
            <MarketChart data={m2Data} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
