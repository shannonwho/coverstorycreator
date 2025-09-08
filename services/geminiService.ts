import { GoogleGenAI, Modality } from "@google/genai";
import type { ImagePart, GeneratedContent } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function generateReadWithMeImage(
  portrait: ImagePart,
  bookCover: ImagePart,
  userPrompt: string,
  stylePrompt: string,
  resolutionPrompt: string
): Promise<GeneratedContent> {
    const fullPrompt = `From the first image, take the person. From the second image, take the book. Create a new image where this person is holding this book. The scene and background should be: ${userPrompt}. ${stylePrompt}. The final image should be generated ${resolutionPrompt}.`;

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image-preview',
          contents: {
            parts: [
              { inlineData: { data: portrait.data, mimeType: portrait.mimeType } },
              { inlineData: { data: bookCover.data, mimeType: bookCover.mimeType } },
              { text: fullPrompt },
            ],
          },
          config: {
              responseModalities: [Modality.IMAGE, Modality.TEXT],
          },
        });

        let imageUrl: string | null = null;
        let text: string | null = null;

        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
                } else if (part.text) {
                    text = part.text;
                }
            }
        }

        if (!imageUrl) {
            throw new Error('API did not return an image. It might be due to safety policies or an invalid prompt.');
        }

        return { imageUrl, text };
        
    } catch (error) {
        console.error("Gemini API call failed:", error);
        if (error instanceof Error && error.message.includes('SAFETY')) {
            throw new Error("The request was blocked due to safety settings. Please adjust your prompt.");
        }
        throw new Error("Failed to generate image. Please try again later.");
    }
}