
import { GoogleGenAI } from "@google/genai";

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Robust retry wrapper with exponential backoff specifically for rate limit (429) errors.
 */
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      // Check for various ways 429/Resource Exhausted can be reported
      const errorStr = JSON.stringify(error);
      const isRateLimit = 
        error?.status === 429 || 
        error?.error?.code === 429 || 
        errorStr.includes('429') || 
        errorStr.includes('RESOURCE_EXHAUSTED');

      if (isRateLimit && i < maxRetries - 1) {
        // Exponential backoff: 1s, 2s, 4s... with jitter
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        console.warn(`Rate limit hit. Retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const generateTextContent = async (
  prompt: string, 
  modelId: string = 'gemini-3-flash-preview'
): Promise<{text: string}> => {
  return callWithRetry(async () => {
    try {
      const ai = getClient();
      const response = await ai.models.generateContent({
        model: modelId,
        contents: prompt
      });
      return { text: response.text || "No response generated." };
    } catch (error) {
      console.error("Text Gen Error:", error);
      throw error;
    }
  });
};

export const generateImageContent = async (prompt: string): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    // Check if there was a safety rejection or text explanation
    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
    if (textPart?.text) {
      throw new Error(`Generation failed: ${textPart.text}`);
    }
    
    throw new Error("The model did not return an image. It might have been blocked or the prompt was too complex.");
  });
};

export const editImageContent = async (source: string | string[], instruction: string): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getClient();
    const images = Array.isArray(source) ? source : [source];
    
    const imageParts = images.map(base64 => {
      const parts = base64.split(',');
      const data = parts[1];
      const mimeType = parts[0].split(';')[0].split(':')[1];
      return { inlineData: { data, mimeType } };
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          ...imageParts,
          { text: instruction }
        ],
      },
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
    if (textPart?.text) {
      throw new Error(`Transformation failed: ${textPart.text}`);
    }
    
    throw new Error("Transformation failed. No image returned.");
  });
};

export const styleTransferContent = async (styleImage: string, contentImage: string, instruction: string): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getClient();
    
    const stylePart = {
      inlineData: {
        data: styleImage.split(',')[1],
        mimeType: styleImage.split(',')[0].split(';')[0].split(':')[1]
      }
    };
    
    const contentPart = {
      inlineData: {
        data: contentImage.split(',')[1],
        mimeType: contentImage.split(',')[0].split(';')[0].split(':')[1]
      }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          stylePart,
          contentPart,
          { text: `Style Transfer Instruction: ${instruction || "Apply the art style from the first image to the subject and content of the second image. Keep the character and composition of the second image but use the colors, lighting, and artistic style of the first image."}` }
        ],
      },
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
    if (textPart?.text) {
      throw new Error(`Style transfer failed: ${textPart.text}`);
    }
    
    throw new Error("Style transfer failed. No image returned.");
  });
};

export const generateVideoContent = async (
  base64Image: string, 
  prompt: string,
  onProgress?: (msg: string) => void
): Promise<string> => {
  // Video generation is an async operation, retrying the initial call if needed
  const operation = await callWithRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const parts = base64Image.split(',');
    const data = parts[1];
    const mimeType = parts[0].split(';')[0].split(':')[1] || 'image/png';

    onProgress?.("Initiating Veo Cinematic Engine...");
    
    return await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || 'Cinematic animation of this anime character with fluid movement and dramatic lighting',
      image: {
        imageBytes: data,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
  });

  const loadingMessages = [
    "Analyzing visual keyframes...",
    "Synthesizing motion vectors...",
    "Rendering cinematic fluidity...",
    "Applying studio-grade interpolation...",
    "Polishing the final animation..."
  ];
  let msgIndex = 0;
  let currentOp = operation;

  while (!currentOp.done) {
    onProgress?.(loadingMessages[msgIndex % loadingMessages.length]);
    msgIndex++;
    await new Promise(resolve => setTimeout(resolve, 8000));
    
    // Re-initialize AI client to ensure token/key freshness if relevant
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    currentOp = await callWithRetry(() => ai.operations.getVideosOperation({ operation: currentOp }));
  }

  const downloadLink = currentOp.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed: No download link provided.");

  onProgress?.("Finalizing video stream...");
  const fetchResponse = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': process.env.API_KEY || '',
    },
  });
  if (!fetchResponse.ok) throw new Error("Failed to download generated video.");
  
  const blob = await fetchResponse.blob();
  return URL.createObjectURL(blob);
};
