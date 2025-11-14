import React, { useState, useCallback } from 'react';
import { type AnalysisResult, Sentiment } from '../types';
import { analyzeText } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';
import ErrorMessage from './common/ErrorMessage';
import SentimentPieChart from './charts/SentimentPieChart';
import ComparativeBarChart from './charts/ComparativeBarChart';

interface BatchPageProps {
  onBatchAnalysisComplete: (results: AnalysisResult[]) => void;
  primaryColor: string;
  accentColor: string;
  mode: 'light' | 'dark';
}

const MAX_TEXT_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_TEXT_FILE_LINES = 200;

const BatchPage: React.FC<BatchPageProps> = ({ onBatchAnalysisComplete, primaryColor, accentColor, mode }) => {
  const [file1, setFile1] = useState<File | null>(null);
  const [results1, setResults1] = useState<AnalysisResult[]>([]);
  const [isLoading1, setIsLoading1] = useState(false);
  const [error1, setError1] = useState<string | null>(null);

  const [file2, setFile2] = useState<File | null>(null);
  const [results2, setResults2] = useState<AnalysisResult[]>([]);
  const [isLoading2, setIsLoading2] = useState(false);
  const [error2, setError2] = useState<string | null>(null);

  const textColor = mode === 'dark' ? '#E5E7EB' : '#374151';

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, source: 1 | 2) => {
    const selectedFile = event.target.files?.[0];
    const fileInput = event.target;
    if (selectedFile) {
      const setError = source === 1 ? setError1 : setError2;
      const setFile = source === 1 ? setFile1 : setFile2;
      const setResults = source === 1 ? setResults1 : setResults2;

      if (selectedFile.type !== 'text/plain') {
        setError('Please upload a valid .txt file.');
        setFile(null);
        if (fileInput) fileInput.value = '';
      } else if (selectedFile.size > MAX_TEXT_FILE_SIZE_BYTES) {
        setError(`Text file size exceeds the limit of ${MAX_TEXT_FILE_SIZE_BYTES / 1024 / 1024}MB.`);
        setFile(null);
        if (fileInput) fileInput.value = '';
      } else {
        setFile(selectedFile);
        setError(null);
        setResults([]);
      }
    }
  };
  
  const handleClear = useCallback((source: 1 | 2) => {
    if (source === 1) {
        setFile1(null);
        setResults1([]);
        setIsLoading1(false);
        setError1(null);
        const fileInput = document.getElementById('file-upload-1') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    } else {
        setFile2(null);
        setResults2([]);
        setIsLoading2(false);
        setError2(null);
        const fileInput = document.getElementById('file-upload-2') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    }
  }, []);

  const parseTextFile = (textContent: string): string[] => {
    return textContent.split('\n').filter(line => line.trim() !== '');
  };

  const handleAnalyze = useCallback(async (source: 1 | 2) => {
    const file = source === 1 ? file1 : file2;
    const setIsLoading = source === 1 ? setIsLoading1 : setIsLoading2;
    const setError = source === 1 ? setError1 : setError2;
    const setResults = source === 1 ? setResults1 : setResults2;

    if (!file) {
      setError('Please select a file to analyze.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const fileContent = e.target?.result as string;
      try {
        const textsToAnalyze = parseTextFile(fileContent);
        if(textsToAnalyze.length === 0) {
            throw new Error("No valid text entries found in the file.");
        }
        if (textsToAnalyze.length > MAX_TEXT_FILE_LINES) {
          throw new Error(`The file contains ${textsToAnalyze.length} lines, which exceeds the maximum limit of ${MAX_TEXT_FILE_LINES}.`);
        }

        const batchResults: AnalysisResult[] = [];
        for (const text of textsToAnalyze) {
          // Increased delay to avoid hitting API rate limits (e.g., 15 requests per minute)
          await new Promise(resolve => setTimeout(resolve, 4100));
          const analysisData = await analyzeText(text);
          batchResults.push({
            id: `${new Date().toISOString()}-${Math.random()}`,
            text,
            timestamp: Date.now(),
            ...analysisData,
          });
          setResults([...batchResults]);
        }
        onBatchAnalysisComplete(batchResults);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred during batch processing.');
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  }, [file1, file2, onBatchAnalysisComplete]);
  
  const renderResultsTable = (results: AnalysisResult[]) => (
    <div className="overflow-x-auto max-h-96">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Text</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sentiment</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Confidence</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {results.map(r => (
            <tr key={r.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 max-w-sm truncate">{r.text}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    r.sentiment === Sentiment.Positive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    r.sentiment === Sentiment.Negative ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                }`}>
                  {r.sentiment}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{(r.confidence * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Batch & Compare</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">Upload up to two text (.txt) files to analyze and compare their sentiment distributions. Each line in a file will be analyzed as a single piece of text.</p>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Data Source 1</h3>
          <div className="space-y-4">
            <input
              id="file-upload-1"
              type="file" accept=".txt" onChange={(e) => handleFileChange(e, 1)}
              className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 dark:file:bg-gray-700 file:text-gray-700 dark:file:text-gray-300 hover:file:bg-gray-200 dark:hover:file:bg-gray-600"
              disabled={isLoading1}
            />
            <div className="flex items-center gap-2 w-full">
               <button onClick={() => handleClear(1)} disabled={isLoading1} className="w-1/2 px-4 py-2 bg-gray-500 text-white font-medium text-sm rounded-lg shadow-md hover:bg-gray-600 disabled:bg-gray-400">Clear</button>
               <button onClick={() => handleAnalyze(1)} disabled={isLoading1 || !file1} className="w-1/2 px-4 py-2 bg-primary text-white font-medium text-sm rounded-lg shadow-md hover:bg-secondary disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center">
                 {isLoading1 ? <Spinner /> : 'Analyze Source 1'}
               </button>
            </div>
            {isLoading1 && (
              <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2 text-center">
                Processing... To comply with API rate limits, requests are sent every ~4 seconds. Please be patient.
              </p>
            )}
            <ErrorMessage message={error1} />
            {results1.length > 0 && (
                <div className="h-64 mt-4">
                    <SentimentPieChart data={results1} textColor={textColor} />
                </div>
            )}
          </div>
        </Card>
        
        <Card>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Data Source 2</h3>
           <div className="space-y-4">
            <input
              id="file-upload-2"
              type="file" accept=".txt" onChange={(e) => handleFileChange(e, 2)}
              className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 dark:file:bg-gray-700 file:text-gray-700 dark:file:text-gray-300 hover:file:bg-gray-200 dark:hover:file:bg-gray-600"
              disabled={isLoading2}
            />
            <div className="flex items-center gap-2 w-full">
               <button onClick={() => handleClear(2)} disabled={isLoading2} className="w-1/2 px-4 py-2 bg-gray-500 text-white font-medium text-sm rounded-lg shadow-md hover:bg-gray-600 disabled:bg-gray-400">Clear</button>
               <button onClick={() => handleAnalyze(2)} disabled={isLoading2 || !file2} className="w-1/2 px-4 py-2 bg-primary text-white font-medium text-sm rounded-lg shadow-md hover:bg-secondary disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center">
                 {isLoading2 ? <Spinner /> : 'Analyze Source 2'}
               </button>
            </div>
            {isLoading2 && (
              <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2 text-center">
                Processing... To comply with API rate limits, requests are sent every ~4 seconds. Please be patient.
              </p>
            )}
            <ErrorMessage message={error2} />
             {results2.length > 0 && (
                <div className="h-64 mt-4">
                    <SentimentPieChart data={results2} textColor={textColor} />
                </div>
            )}
          </div>
        </Card>
      </div>

      {results1.length > 0 && results2.length > 0 && (
        <Card>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Comparative Analysis</h3>
            <ComparativeBarChart 
                data1={results1}
                data2={results2}
                color1={primaryColor}
                color2={accentColor}
                textColor={textColor}
                name1={file1?.name || 'Source 1'}
                name2={file2?.name || 'Source 2'}
            />
        </Card>
      )}

      {results1.length > 0 && (
          <Card>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Results: {file1?.name || 'Data Source 1'}</h3>
            {renderResultsTable(results1)}
          </Card>
      )}

       {results2.length > 0 && (
          <Card>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Results: {file2?.name || 'Data Source 2'}</h3>
            {renderResultsTable(results2)}
          </Card>
      )}

    </div>
  );
};

export default BatchPage;