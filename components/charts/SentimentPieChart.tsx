
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { type AnalysisResult, Sentiment } from '../../types';

interface SentimentPieChartProps {
  data: AnalysisResult[];
  textColor?: string;
}

const COLORS = {
  [Sentiment.Positive]: '#22c55e',
  [Sentiment.Negative]: '#ef4444',
  [Sentiment.Neutral]: '#a1a1aa',
};

const SentimentPieChart: React.FC<SentimentPieChartProps> = ({ data, textColor = '#333' }) => {
  const chartData = Object.values(Sentiment).map(sentiment => ({
    name: sentiment.charAt(0).toUpperCase() + sentiment.slice(1).toLowerCase(),
    value: data.filter(r => r.sentiment === sentiment).length,
  })).filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius="80%"
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.name.toUpperCase() as Sentiment]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            border: '1px solid #ccc',
            color: '#333'
          }}
          wrapperClassName="dark:!bg-gray-700 dark:!border-gray-600"
        />
        <Legend wrapperStyle={{ color: textColor }} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default SentimentPieChart;