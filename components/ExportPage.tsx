
import React from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { type AnalysisResult, Sentiment } from '../types';
import Card from './common/Card';

interface ExportPageProps {
  results: AnalysisResult[];
  primaryColor: string;
}

const ExportPage: React.FC<ExportPageProps> = ({ results, primaryColor }) => {
  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const exportToCSV = () => {
    if (results.length === 0) return;
    const header = "id,timestamp,text,sentiment,confidence,keywords,explanation\n";
    const rows = results.map(r => 
      [
        r.id,
        new Date(r.timestamp).toISOString(),
        `"${r.text.replace(/"/g, '""')}"`,
        r.sentiment,
        r.confidence,
        `"${r.keywords.join(';')}"`,
        `"${r.explanation.replace(/"/g, '""')}"`
      ].join(',')
    ).join('\n');
    downloadFile(header + rows, 'sentiment_analysis_results.csv', 'text/csv');
  };

  const exportToJSON = () => {
    if (results.length === 0) return;
    const jsonString = JSON.stringify(results, null, 2);
    downloadFile(jsonString, 'sentiment_analysis_results.json', 'application/json');
  };

  const exportToPDF = () => {
    if (results.length === 0) return;

    const doc = new jsPDF();
    
    // --- Calculate Summary ---
    const total = results.length;
    const positiveCount = results.filter(r => r.sentiment === Sentiment.Positive).length;
    const negativeCount = results.filter(r => r.sentiment === Sentiment.Negative).length;
    const neutralCount = results.filter(r => r.sentiment === Sentiment.Neutral).length;

    const toPercent = (count: number) => ((count / total) * 100).toFixed(1);

    // --- Add Content to PDF ---
    // Title
    doc.setFontSize(20);
    doc.text("Sentiment Analysis Report", 14, 22);

    // Summary
    doc.setFontSize(12);
    let yPos = 35;
    doc.text(`Total Analyses: ${total}`, 14, yPos);
    yPos += 8;
    doc.text(`Positive Sentiment: ${positiveCount} (${toPercent(positiveCount)}%)`, 14, yPos);
    yPos += 8;
    doc.text(`Negative Sentiment: ${negativeCount} (${toPercent(negativeCount)}%)`, 14, yPos);
    yPos += 8;
    doc.text(`Neutral Sentiment: ${neutralCount} (${toPercent(neutralCount)}%)`, 14, yPos);

    // Table
    const tableColumn = ["Sentiment", "Confidence", "Text", "Explanation"];
    const tableRows = results.map(result => [
        result.sentiment,
        `${(result.confidence * 100).toFixed(1)}%`,
        result.text,
        result.explanation,
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: yPos + 10,
      theme: 'grid',
      headStyles: {
        fillColor: primaryColor
      },
    });
    
    // --- Save the PDF ---
    doc.save('sentiment_analysis_report.pdf');
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Export Results</h2>
          <div className="flex gap-2 mt-4 sm:mt-0 flex-wrap">
            <button
              onClick={exportToCSV}
              disabled={results.length === 0}
              className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-gray-400 dark:disabled:bg-gray-600"
            >
              Export to CSV
            </button>
            <button
              onClick={exportToJSON}
              disabled={results.length === 0}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600"
            >
              Export to JSON
            </button>
            <button
              onClick={exportToPDF}
              disabled={results.length === 0}
              className="px-4 py-2 bg-error text-white font-semibold rounded-lg shadow-md hover:bg-red-700 disabled:bg-gray-400 dark:disabled:bg-gray-600"
            >
              Export to PDF
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">No results to display or export. Please analyze some text first.</p>
        ) : (
          <div className="overflow-x-auto max-h-[70vh]">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sentiment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Confidence</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Text</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Explanation</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {results.map(r => (
                    <tr key={r.id}>
                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            r.sentiment === Sentiment.Positive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                            r.sentiment === Sentiment.Negative ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                            'bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-200'
                        }`}>
                          {r.sentiment}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{(r.confidence * 100).toFixed(1)}%</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-md">{r.text}</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 max-w-md">{r.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ExportPage;
