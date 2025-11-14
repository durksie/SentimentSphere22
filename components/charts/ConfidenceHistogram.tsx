
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { type AnalysisResult } from '../../types';

interface ConfidenceHistogramProps {
  data: AnalysisResult[];
  barColor: string;
  textColor?: string;
}

const ConfidenceHistogram: React.FC<ConfidenceHistogramProps> = ({ data, barColor, textColor = '#333' }) => {
  const histogramData = Array.from({ length: 10 }, (_, i) => {
    const min = i / 10;
    const max = (i + 1) / 10;
    return {
      name: `${Math.round(min * 100)}-${Math.round(max * 100)}%`,
      count: data.filter(d => d.confidence >= min && d.confidence < max).length
    };
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={histogramData}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
        <XAxis dataKey="name" tick={{ fill: textColor }} />
        <YAxis allowDecimals={false} tick={{ fill: textColor }}/>
        <Tooltip 
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              border: '1px solid #ccc',
              color: '#333'
            }}
            wrapperClassName="dark:!bg-gray-700 dark:!border-gray-600"
        />
        <Legend wrapperStyle={{ color: textColor }}/>
        <Bar dataKey="count" fill={barColor} name="Number of Analyses" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ConfidenceHistogram;