// Fix for SpeechRecognition API types not being in default TS lib.
// This adds the necessary types to the global window object.
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { type AnalysisResult, Sentiment } from '../types';
import { analyzeText, analyzeImageAndText } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';
import ErrorMessage from './common/ErrorMessage';
import { XMarkIcon, MicrophoneIcon } from './common/icons';

interface HomePageProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
}

const MAX_TEXT_LENGTH = 15000;
const MAX_IMAGE_SIZE_BYTES = 4 * 1024 * 1024; // 4MB
const MAX_TEXT_FILE_SIZE_BYTES = 1 * 1024 * 1024; // 1MB

const sentimentStyles: Record<Sentiment, { banner: string; text: string; progress: string }> = {
  [Sentiment.Positive]: { 
    banner: 'bg-green-100 dark:bg-green-900/50 border-green-500 dark:border-green-600', 
    text: 'text-green-700 dark:text-green-300', 
    progress: 'bg-green-500' 
  },
  [Sentiment.Negative]: { 
    banner: 'bg-red-100 dark:bg-red-900/50 border-red-500 dark:border-red-600', 
    text: 'text-red-700 dark:text-red-300', 
    progress: 'bg-red-500' 
  },
  [Sentiment.Neutral]: { 
    banner: 'bg-gray-100 dark:bg-gray-700/50 border-gray-500 dark:border-gray-600', 
    text: 'text-gray-700 dark:text-gray-300', 
    progress: 'bg-gray-500' 
  },
};

const HomePage: React.FC<HomePageProps> = ({ onAnalysisComplete }) => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setText(transcript);
      };

      recognition.onerror = (event) => {
        setError(`Speech recognition error: ${event.error}. Please ensure microphone access is granted.`);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognitionRef.current = recognition;
    }
  }, []);

  const handleClear = useCallback(() => {
      setText('');
      setIsLoading(false);
      setError(null);
      setResult(null);
      setImageFile(null);
      setImagePreview(null);
  
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }, [isRecording]);

  const handleToggleRecording = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (isRecording) {
      recognition.stop();
    } else {
      setText(''); // Clear text for new recording
      setError(null);
      setResult(null);
      try {
        recognition.start();
        setIsRecording(true);
      } catch (e) {
        setError("Could not start voice recording. Please try again.");
        setIsRecording(false);
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const fileInput = event.target;
    if (file) {
      setText('');
      setImageFile(null);
      setImagePreview(null);
      setResult(null);
      setError(null);

      if (file.type.startsWith('image/')) {
        if (file.size > MAX_IMAGE_SIZE_BYTES) {
          setError(`Image file size exceeds the limit of ${MAX_IMAGE_SIZE_BYTES / 1024 / 1024}MB.`);
          if (fileInput) fileInput.value = '';
          return;
        }
        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        // FIX: Corrected typo `readDataURL` to `readAsDataURL`.
        reader.readAsDataURL(file);
        setText('What is the sentiment conveyed in this image?'); 
      } else if (file.type === 'text/plain') {
        if (file.size > MAX_TEXT_FILE_SIZE_BYTES) {
          setError(`Text file size exceeds the limit of ${MAX_TEXT_FILE_SIZE_BYTES / 1024}KB.`);
          if (fileInput) fileInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
          const fileText = e.target?.result as string;
          if (fileText.length > MAX_TEXT_LENGTH) {
            setError(`The content of the .txt file exceeds the maximum length of ${MAX_TEXT_LENGTH} characters.`);
            if (fileInput) fileInput.value = '';
            setText('');
          } else {
            setText(fileText);
          }
        };
        reader.readAsText(file);
      } else {
          setError("Unsupported file type. Please upload a .txt, .png, .jpg, or .jpeg file.");
          if (fileInput) fileInput.value = '';
      }
    }
  };
  
  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (text === 'What is the sentiment conveyed in this image?') {
        setText('');
    }
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if(fileInput) fileInput.value = '';
  };

  const handleAnalyze = useCallback(async () => {
    if (!text.trim() && !imageFile) {
      setError('Please enter some text or upload an image to analyze.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let analysisData;
      if (imageFile && imagePreview) {
        const base64Data = imagePreview.split(',')[1];
        const mimeType = imageFile.type;
        analysisData = await analyzeImageAndText(text, { data: base64Data, mimeType });
      } else {
        analysisData = await analyzeText(text);
      }
      
      const newResult: AnalysisResult = {
        id: new Date().toISOString(),
        text: text,
        timestamp: Date.now(),
        ...analysisData,
      };
      setResult(newResult);
      onAnalysisComplete(newResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [text, onAnalysisComplete, imageFile, imagePreview]);

  const isTextTooLong = text.length > MAX_TEXT_LENGTH;

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Single Analysis</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">Enter text, record your voice, or upload a .txt or image file to analyze its sentiment.</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={isRecording ? "Listening..." : (imagePreview ? "Optionally, add context for the image analysis..." : "Enter your text here to analyze sentiment...")}
          className="w-full h-40 p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
          disabled={isLoading}
        />
        <div className={`mt-1 text-right text-sm ${isTextTooLong ? 'text-red-500 font-semibold' : 'text-gray-500 dark:text-gray-400'}`}>
          {text.length} / {MAX_TEXT_LENGTH}
        </div>
        
        {imagePreview && (
          <div className="mt-4 relative w-fit">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Image Preview:</p>
            <img src={imagePreview} alt="Analysis preview" className="rounded-lg max-h-48 w-auto shadow-md" />
            <button 
                onClick={handleRemoveImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                aria-label="Remove image"
            >
                <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <input
              id="file-upload"
              type="file"
              accept=".txt,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              className="text-sm text-gray-500 dark:text-gray-400 file:mr-2 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 dark:file:bg-gray-700 file:text-gray-700 dark:file:text-gray-300 hover:file:bg-gray-200 dark:hover:file:bg-gray-600"
              disabled={isLoading || isRecording}
            />
             <div className="flex items-center gap-2">
                {isSpeechSupported && (
                  <button
                    onClick={handleToggleRecording}
                    disabled={isLoading}
                    className={`flex items-center justify-center p-2.5 rounded-full transition-colors duration-200 ${
                      isRecording 
                        ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
                        : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500'
                    }`}
                    aria-label={isRecording ? 'Stop recording' : 'Start recording'}
                  >
                    <MicrophoneIcon className="w-5 h-5" />
                  </button>
                )}
             </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
                onClick={handleClear}
                disabled={isLoading}
                className="w-full sm:w-auto px-6 py-2.5 bg-gray-500 text-white font-medium text-sm leading-tight uppercase rounded-lg shadow-md hover:bg-gray-600 focus:bg-gray-600 focus:shadow-lg focus:outline-none focus:ring-0 active:bg-gray-700 active:shadow-lg transition duration-150 ease-in-out disabled:bg-gray-400 dark:disabled:bg-gray-600"
            >
                Clear
            </button>
            <button
              onClick={handleAnalyze}
              disabled={isLoading || (!text.trim() && !imageFile) || isTextTooLong}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary text-white font-medium text-sm leading-tight uppercase rounded-lg shadow-md hover:bg-secondary focus:bg-secondary focus:shadow-lg focus:outline-none focus:ring-0 active:bg-blue-800 active:shadow-lg transition duration-150 ease-in-out disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? <Spinner /> : 'Analyze Sentiment'}
            </button>
          </div>
        </div>
      </Card>

      <ErrorMessage message={error} />
      
      {result && (
         <Card>
            <div className={`p-4 border-l-4 rounded-lg ${sentimentStyles[result.sentiment].banner} ${sentimentStyles[result.sentiment].text}`}>
                <p className="text-2xl font-bold uppercase">{result.sentiment}</p>
            </div>
            <div className="mt-4 space-y-4">
                <div>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">Confidence Score</p>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mt-1">
                        <div className={`${sentimentStyles[result.sentiment].progress} h-4 rounded-full`} style={{ width: `${result.confidence * 100}%` }}></div>
                    </div>
                    <p className="text-right text-sm text-gray-600 dark:text-gray-400">{(result.confidence * 100).toFixed(2)}%</p>
                </div>
                <div>
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">Keywords Driving Sentiment</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {result.keywords.map((keyword, index) => (
                            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-sm font-medium rounded-full">{keyword}</span>
                        ))}
                    </div>
                </div>
                 <div>
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">Why this sentiment?</h3>
                    <p className="mt-1 text-gray-600 dark:text-gray-400 italic">"{result.explanation}"</p>
                </div>
            </div>
         </Card>
      )}
    </div>
  );
};

export default HomePage;