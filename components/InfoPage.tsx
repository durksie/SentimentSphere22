import React from 'react';
import Card from './common/Card';

const InfoPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Project Information</h2>
        
        <div className="space-y-4 text-gray-700 dark:text-gray-300">
          <section>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">Gemini API Justification</h3>
            <p>
              This application leverages Google's Gemini API for its sentiment analysis capabilities. Gemini was chosen for its state-of-the-art performance, advanced reasoning, and its ability to provide structured JSON output. This allows for reliable extraction of sentiment, confidence scores, keywords, and explanations in a single API call, simplifying the application logic and providing a richer user experience.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">Model Limitations</h3>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Bias:</strong> Like all large language models, Gemini may reflect biases present in its training data, which can affect sentiment classification for certain topics or demographics.</li>
              <li><strong>Sarcasm & Nuance:</strong> The model may struggle to accurately detect sarcasm, irony, and complex linguistic nuances, potentially leading to misclassification.</li>
              <li><strong>Short Texts:</strong> Sentiment analysis on very short or ambiguous texts (e.g., "Okay") can be less reliable as context is limited.</li>
              <li><strong>Context Length:</strong> While powerful, the model has a maximum context window. Extremely long texts may be truncated, affecting the overall sentiment analysis.</li>
            </ul>
          </section>

          <section>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">Confidence Threshold</h3>
            <p>
              The confidence score indicates the model's certainty in its classification. A higher score means greater confidence. As a general guideline, classifications with a confidence score below 70% should be interpreted with caution, as they may indicate ambiguity in the text or difficulty in classification.
            </p>
          </section>

          <section>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">User Guide</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li><strong>Home:</strong> Enter text into the text area or upload a .txt file. Click "Analyze Sentiment" to see the results.</li>
              <li><strong>Batch:</strong> Upload one or two .txt files for batch processing. Each line in a file will be treated as a separate text for analysis.</li>
              <li><strong>Visualizations:</strong> After performing an analysis, navigate here to see charts of your data.</li>
              <li><strong>Export:</strong> View all results from your session in a table and export them to CSV, JSON, or PDF format.</li>
            </ol>
          </section>

          <section>
            {/* Note to the developer/user of this code, as requested */}
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">Next Steps for Developer</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <li>Create a 3-minute demo video showcasing the application's features.</li>
                <li>Perform an accuracy report on 50 samples as a separate activity to validate the model's performance on your specific domain.</li>
                <li>Deploy this application on a platform like Vercel, Netlify, or another static site host.</li>
            </ul>
          </section>

        </div>
      </Card>
    </div>
  );
};

export default InfoPage;