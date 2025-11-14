
import React from 'react';
import { type AnalysisResult, Sentiment } from '../types';
import Card from './common/Card';
import SentimentPieChart from './charts/SentimentPieChart';
import ConfidenceHistogram from './charts/ConfidenceHistogram';

interface VisualizationsPageProps {
  results: AnalysisResult[];
  accentColor: string;
  mode: 'light' | 'dark';
}

const VisualizationsPage: React.FC<VisualizationsPageProps> = ({ results, accentColor, mode }) => {
  const textColor = mode === 'dark' ? '#E5E7EB' : '#374151'; // gray-200 for dark, gray-700 for light

  if (results.length === 0) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Visualizations</h2>
        <p className="mt-4 text-gray-600 dark:text-gray-400">No data available to visualize. Please perform an analysis on the Home or Batch page first.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Data Visualizations</h2>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Sentiment Distribution</h3>
                <div className="w-full h-80">
                    <SentimentPieChart data={results} textColor={textColor} />
                </div>
            </Card>
            <Card>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Confidence Score Distribution</h3>
                 <div className="w-full h-80">
                    <ConfidenceHistogram data={results} barColor={accentColor} textColor={textColor} />
                </div>
            </Card>
       </div>
    </div>
  );
};

export default VisualizationsPage;
