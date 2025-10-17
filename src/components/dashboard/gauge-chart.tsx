"use client"

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CardDescription } from '../ui/card';

interface GaugeChartProps {
  value: number;
}

const GaugeChart = ({ value }: GaugeChartProps) => {
  const data = [
    { name: 'Value', value: value },
    { name: 'Remaining', value: 100 - value },
  ];

  const color = value > 75 ? '#22c55e' : value > 40 ? '#f59e0b' : '#ef4444';
  const COLORS = [color, 'hsl(var(--muted))'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="80%"
          startAngle={180}
          endAngle={0}
          innerRadius="70%"
          outerRadius="100%"
          fill="#8884d8"
          paddingAngle={0}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <text
            x="50%"
            y="75%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-foreground text-4xl font-bold"
        >
            {`${Math.round(value)}%`}
        </text>
        <text
            x="50%"
            y="95%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground text-sm"
        >
            Confidence
        </text>
      </PieChart>
    </ResponsiveContainer>
  );
};

export default GaugeChart;
