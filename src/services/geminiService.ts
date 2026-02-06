import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import type { SGSLGloss } from "../../../types";

// Note: Ensure you use the correct package name '@google/generative-ai'
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Simplifies text for users with cognitive impairments.
 */
export const simplifyText = async (text: string, mode: 'easy' | 'summary' | 'keypoints'): Promise<string> => {
  const prompt = `Simplify the following text for a person with cognitive impairments. 
  Target format: ${mode}.
  Original text: "${text}"
  Provide the output in a clear, friendly tone. Avoid complex metaphors.`;

  const result = await model.generateContent(prompt);
  return result.response.text();
};

/**
 * Creates natural-sounding summaries for screen readers.
 */
export const summarizeContent = async (content: string, platform: string): Promise<string> => {
  const prompt = `You are an accessibility assistant. Provide a very brief, 2-3 sentence spoken-word summary 
  of this ${platform} content for a user with visual impairments. 
  Make it sound natural for a voice assistant.
  Content: "${content}"`;

  const result = await model.generateContent(prompt);
  return result.response.text();
};

/**
 * Translates English to SGSL Glosses with Structured Output.
 */
export const translateToSGSL = async (text: string): Promise<SGSLGloss[]> => {
  // Using SchemaType for strict JSON output
  const translationModel = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.ARRAY,
        items: {
          type: SchemaType.OBJECT,
          properties: {
            gloss: { type: SchemaType.STRING },
            duration: { type: SchemaType.NUMBER, description: 'Duration in seconds (2.0 - 4.0).' },
            expression: { 
            type: SchemaType.STRING, 
            enum: ['neutral', 'question', 'emphasis'],
            format: "enum" // <--- Add this line here
            }          },
          required: ['gloss', 'duration', 'expression']
        }
      }
    }
  });

  const prompt = `Translate the following English text into Singapore Sign Language (SGSL) glosses. 
  Follow SGSL grammar (Topic-Comment, Time-Place-Subject-Verb). 
  IMPORTANT: Slow pace requested. Use duration 2.0 to 4.0 for each gloss.
  Text: "${text}"`;

  try {
    const result = await translationModel.generateContent(prompt);
    return JSON.parse(result.response.text());
  } catch (e) {
    console.error("SGSL Translation Error:", e);
    return [{ gloss: "ERROR", duration: 3, expression: 'neutral' }];
  }
};