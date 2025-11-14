
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { type AnalysisResult, Sentiment } from '../../types';

interface ComparativeBarChartProps {
  data1: AnalysisResult[];
  data2: AnalysisResult[];
  color1: string;
  color2: string;
  textColor?: string;
  name1?: string;
  name2?: string;
}

const ComparativeBarChart: React.FC<ComparativeBarChartProps> = ({
  data1,
  data2,
  color1,
  color2,
  textColor = '#333',
  name1 = 'Source 1',
  name2 = 'Source 2',
}) => {
  const processData = (data: AnalysisResult[]) => {
    return {
      [Sentiment.Positive]: data.filter(r => r.sentiment === Sentiment.Positive).length,
      [Sentiment.Negative]: data.filter(r => r.sentiment === Sentiment.Negative).length,
      [Sentiment.Neutral]: data.filter(r => r.sentiment === Sentiment.Neutral).length,
    };
  };

  const counts1 = processData(data1);
  const counts2 = processData(data2);

  const chartData = [
    {
      name: 'Positive',
      [name1]: counts1[Sentiment.Positive],
      [name2]: counts2[Sentiment.Positive],
    },
    {
      name: 'Negative',
      [name1]: counts1[Sentiment.Negative],
      [name2]: counts2[Sentiment.Negative],
    },
    {
      name: 'Neutral',
      [name1]: counts1[Sentiment.Neutral],
      [name2]: counts2[Sentiment.Neutral],
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
        <XAxis dataKey="name" tick={{ fill: textColor }} />
        <YAxis allowDecimals={false} tick={{ fill: textColor }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            border: '1px solid #ccc',
            color: '#333',
          }}
          wrapperClassName="dark:!bg-gray-700 dark:!border-gray-600"
        />
        <Legend wrapperStyle={{ color: textColor }} />
        <Bar dataKey={name1} fill={color1} />
        <Bar dataKey={name2} fill={color2} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ComparativeBarChart;
