import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GenerationOptions {
  aspectRatio?: string;
  negativePrompt?: string;
  seed?: number;
}

export const enhancePrompt = async (basicPrompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert AI image generation prompt engineer. 
Take the following basic description of a person and enhance it into a highly detailed, comma-separated prompt for a photorealistic image generator. 
Focus on lighting, camera angle, skin texture, clothing details, and mood. 
Keep it under 50 words. Do not include introductory text, just the prompt.
Basic description: ${basicPrompt}`,
    });
    return response.text?.trim() || basicPrompt;
  } catch (error) {
    console.error("Prompt Enhancement Error:", error);
    return basicPrompt;
  }
};

export const generatePhoto = async (
  prompt: string, 
  styleTemplate: string,
  options: GenerationOptions = {},
  referenceImage?: string // Base64 string for Img2Img
): Promise<string> => {
  const { aspectRatio = "3:4", negativePrompt } = options;

  let fullPrompt = `Generate a photorealistic image. ${styleTemplate}. Subject description: ${prompt}. High quality, 4k, detailed texture.`;

  // Adjust prompt strategy if a reference image is provided
  if (referenceImage) {
    fullPrompt = `Transform the person in the provided image to match this style: ${styleTemplate}. Description of person: ${prompt}. Maintain the facial features and identity of the person in the reference image, but completely change the background, lighting, and clothing to match the requested style. Photorealistic, high quality.`;
  }

  if (negativePrompt) {
    fullPrompt += ` Ensure the image does not contain: ${negativePrompt}.`;
  }

  try {
    const config: any = {
      imageConfig: {
        aspectRatio: aspectRatio 
      },
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ]
    };

    const parts: any[] = [];

    // Handle Reference Image (Image-to-Image)
    if (referenceImage) {
        // Extract the base64 data and mime type from the data URL
        // Format: data:image/jpeg;base64,/9j/4AAQSkZJRg...
        const matches = referenceImage.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        
        if (matches && matches.length === 3) {
            parts.push({
                inlineData: {
                    mimeType: matches[1],
                    data: matches[2]
                }
            });
        }
    }

    // Add text prompt
    parts.push({ text: fullPrompt });

    // Using gemini-2.5-flash-image for standard generation
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts
      },
      config: config
    });

    // Extract image
    if (response.candidates && response.candidates.length > 0) {
      const candidate = response.candidates[0];
      if (candidate.content && candidate.content.parts) {
        for (const part of candidate.content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const mimeType = part.inlineData.mimeType || 'image/png';
            return `data:${mimeType};base64,${part.inlineData.data}`;
          }
        }
        
        // If no inlineData found, check if it returned text (e.g., safety error)
        const textPart = candidate.content.parts.find(p => p.text);
        if (textPart) {
          throw new Error(`API returned text instead of image: ${textPart.text}`);
        }
      }
      
      // Check for finishReason (e.g., SAFETY)
      if (candidate.finishReason && candidate.finishReason !== 'STOP') {
        throw new Error(`Generation stopped due to: ${candidate.finishReason}`);
      }
    }

    throw new Error("No image data returned from Gemini. Please try a different prompt.");
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error?.message || "Failed to generate image. Please try again.");
  }
};