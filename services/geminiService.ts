import { GoogleGenAI, Modality } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const stageRoom = async (imageFile: File, roomType: string, designStyle: string, imageCount: number = 3): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(imageFile);
  
  // A more direct prompt to enforce consistency with the selected room type.
  const prompt = `This is an image of an empty room that needs to be staged as a ${roomType}. Your only job is to furnish this room as a photorealistic ${roomType} using the '${designStyle}' design style. Ensure the furniture and decor are appropriate for a ${roomType}. The result must be a high-quality image of the furnished ${roomType}, maintaining the original room's structure.`;
  
  const parts = [imagePart, { text: prompt }];

  const generateImage = async (): Promise<string> => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const candidate = response?.candidates?.[0];

    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          return part.inlineData.data;
        }
      }
    }
    
    if (candidate?.finishReason === 'SAFETY') {
      throw new Error("Image generation was blocked due to safety settings.");
    }
    
    throw new Error("The API did not return an image. It might be due to the prompt or image provided.");
  };

  // Generate images sequentially to avoid hitting API rate limits.
  const generatedImages: string[] = [];
  const errors: Error[] = [];

  for (let i = 0; i < imageCount; i++) {
    try {
      const image = await generateImage();
      generatedImages.push(image);
    } catch (error) {
      console.warn(`Image generation attempt ${i + 1} of ${imageCount} failed:`, error);
      errors.push(error instanceof Error ? error : new Error(String(error)));
    }
  }

  if (generatedImages.length > 0) {
    if (errors.length > 0) {
      console.warn(`Successfully generated ${generatedImages.length} images, but ${errors.length} attempts failed.`);
    }
    return generatedImages;
  }
  
  // If all generations failed, throw a consolidated, more informative error.
  if (errors.length > 0) {
    const firstError = errors[0];
    
    // Check for a rate limit error specifically and provide a user-friendly message.
    if (firstError.message.includes('429') || firstError.message.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('API Rate Limit Exceeded. Please wait a moment before trying again. This can happen during periods of high traffic.');
    }
    
    throw new Error(`Image generation failed. Please try again. Details: ${firstError.message}`);
  }

  throw new Error("Failed to generate any images after multiple attempts.");
};