import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { type AnalysisResult, Sentiment } from '../types';

// IMPORTANT: The API key must be set in the environment variables.
// The application assumes `process.env.API_KEY` is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MAX_TEXT_LENGTH = 15000;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    sentiment: {
      type: Type.STRING,
      enum: [Sentiment.Positive, Sentiment.Negative, Sentiment.Neutral],
      description: 'The overall sentiment of the text.'
    },
    confidence: {
      type: Type.NUMBER,
      description: 'A confidence score between 0 and 1 for the sentiment classification.'
    },
    keywords: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'An array of up to 5 keywords or phrases that most influenced the sentiment.'
    },
    explanation: {
      type: Type.STRING,
      description: 'A brief, one-sentence explanation of why the sentiment was chosen, based on the keywords.'
    }
  },
  required: ['sentiment', 'confidence', 'keywords', 'explanation']
};

// Centralized response handler to check for API errors and parse data
const handleApiResponse = (response: GenerateContentResponse): Omit<AnalysisResult, 'id' | 'text' | 'timestamp'> => {
    const candidate = response.candidates?.[0];

    // Check for non-OK finish reasons from the API
    if (!candidate || (candidate.finishReason && candidate.finishReason !== 'STOP')) {
        const reason = candidate?.finishReason || 'UNKNOWN';
        let message = `Analysis failed. Reason: ${reason}.`;
        if (reason === 'SAFETY') {
            message += " The content may have been blocked due to safety policies.";
        } else if (reason === 'RECITATION') {
            message += " The response was blocked for being too similar to training data.";
        }
        throw new Error(message);
    }
    
    const jsonString = response.text?.trim();
    if (!jsonString) {
        throw new Error("Failed to get a valid response from the API. The response was empty.");
    }

    let parsed;
    try {
        parsed = JSON.parse(jsonString);
    } catch (parseError) {
        console.error("JSON parsing error:", parseError, "Raw response:", jsonString);
        throw new Error("The API returned a malformed response. Could not parse the sentiment data.");
    }

    // Validate the parsed object against the expected structure
    if (
      !parsed.sentiment ||
      typeof parsed.confidence !== 'number' ||
      !Array.isArray(parsed.keywords) ||
      typeof parsed.explanation !== 'string'
    ) {
      throw new Error("Invalid response format from API. The received data is incomplete.");
    }

    return parsed;
};

// Centralized error handler to create user-friendly messages
const handleApiError = (error: unknown): Error => {
    console.error("Gemini Service Error:", error);
    if (error instanceof Error) {
        if (error.message.toLowerCase().includes('failed to fetch') || error.message.toLowerCase().includes('network request failed')) {
            return new Error("Network error. Please check your internet connection and try again.");
        }
        // Pass through specific, user-friendly errors from our handlers
        return error;
    }
    // Fallback for unexpected errors
    return new Error("An unexpected error occurred. The API may be unavailable or experiencing issues.");
};

export const analyzeText = async (text: string): Promise<Omit<AnalysisResult, 'id' | 'text' | 'timestamp'>> => {
  try {
    if (!text || text.trim() === '') {
        throw new Error("Input text cannot be empty.");
    }
    if (text.length > MAX_TEXT_LENGTH) {
        throw new Error(`Input text exceeds the maximum length of ${MAX_TEXT_LENGTH} characters.`);
    }
      
    const prompt = `Analyze the sentiment of the following text. Provide the sentiment (POSITIVE, NEGATIVE, or NEUTRAL), a confidence score, the top 5 keywords influencing the sentiment, and a brief explanation.

Text: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    return handleApiResponse(response);

  } catch (error) {
    throw handleApiError(error);
  }
};

export const analyzeImageAndText = async (
    text: string, 
    image: { data: string; mimeType: string }
): Promise<Omit<AnalysisResult, 'id' | 'text' | 'timestamp'>> => {
    try {
        if (text.length > MAX_TEXT_LENGTH) {
            throw new Error(`Context text exceeds the maximum length of ${MAX_TEXT_LENGTH} characters.`);
        }
        
        const textPart = { text: `Analyze the sentiment of the following image with this context: "${text}". Provide the sentiment (POSITIVE, NEGATIVE, or NEUTRAL), a confidence score, the top 5 keywords describing the image that influence the sentiment, and a brief explanation.` };
        const imagePart = {
            inlineData: {
                data: image.data,
                mimeType: image.mimeType,
            },
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.2,
            },
        });

        return handleApiResponse(response);

    } catch (error) {
        throw handleApiError(error);
    }
};