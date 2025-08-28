
'use server';

import { z } from 'zod';
import { recommendMusic } from '@/ai/flows/recommend-music';
import { songs, type Song } from '@/lib/music-data';
import { analyzeImage } from '@/ai/flows/analyze-image';
import { moodChatbot, type ChatbotMessage } from '@/ai/flows/mood-chatbot';

const textInputSchema = z.object({
  text: z.string().min(10, { message: 'Please enter a little more about how you feel.' }),
});

const imageInputSchema = z.object({
    imageDataUri: z.string().min(1, { message: 'Please provide an image.' }),
});

const chatInputSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'model']),
    text: z.string(),
  })),
});

export interface ActionState {
  songs?: Song[];
  error?: string;
  genre?: string;
  mood?: string;
  emotion?: string;
}

const emotionMap: { [key: string]: string } = {
  positive: 'happy',
  negative: 'sad',
  neutral: 'chill',
  happy: 'happy',
  sad: 'sad',
  angry: 'energetic',
  surprised: 'upbeat',
  upbeat: 'upbeat',
  energetic: 'energetic',
  chill: 'chill',
};

async function getRecommendations(emotion: string, sourceEmotion?: string): Promise<ActionState> {
    try {
        const mappedEmotion = emotionMap[emotion.toLowerCase()] || 'chill';
        const musicRecommendation = await recommendMusic({ emotion: mappedEmotion });

        if (!musicRecommendation.playlist || musicRecommendation.playlist.length === 0) {
            return { error: "Couldn't find any songs for your mood. Try expressing yourself differently!" };
        }
        
        const recommendedSongs = musicRecommendation.playlist.map(songTitle => {
            return songs.find(s => s.title.toLowerCase() === songTitle.toLowerCase());
        }).filter((s): s is Song => s !== undefined);


        if (recommendedSongs.length === 0) {
            return { error: "Couldn't find any songs for your mood. Try expressing yourself differently!" };
        }

        const shuffled = recommendedSongs.sort(() => 0.5 - Math.random());
        const selectedSongs = shuffled.slice(0, 5);

        return { songs: selectedSongs, genre: musicRecommendation.genre, mood: musicRecommendation.mood, emotion: sourceEmotion };

    } catch (e) {
        console.error(e);
        return { error: 'An unexpected error occurred with the AI. Please try again.' };
    }
}


export async function getMusicRecommendations(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network latency

  const validatedFields = textInputSchema.safeParse({
    text: formData.get('text'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.text?.[0],
    };
  }

  try {
    const { output: sentimentResult } = await ai.generate({
        prompt: `Analyze the sentiment of this text and classify it as positive, negative, or neutral. Text: ${validatedFields.data.text}`,
        output: {
            schema: z.object({
                sentiment: z.string(),
            })
        }
    });
    if (!sentimentResult) return { error: 'Could not analyze sentiment.'}
    return await getRecommendations(sentimentResult.sentiment, sentimentResult.sentiment);

  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred with the AI. Please try again.' };
  }
}

export async function getMusicRecommendationsFromImage(prevState: ActionState, formData: FormData): Promise<ActionState> {
    const imageDataUri = formData.get('imageDataUri');

    // If the form is submitted without an image URI, just return the initial state.
    if (!imageDataUri) {
        return { songs: undefined, error: undefined, genre: undefined, mood: undefined, emotion: undefined };
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
  
    const validatedFields = imageInputSchema.safeParse({
      imageDataUri: imageDataUri,
    });
  
    if (!validatedFields.success) {
        const errorMessage = validatedFields.error.flatten().fieldErrors.imageDataUri?.[0] || 'An unknown error occurred.';
      return {
        error: errorMessage,
      };
    }
  
    try {
      const imageAnalysisResult = await analyzeImage({ photoDataUri: validatedFields.data.imageDataUri });
      return await getRecommendations(imageAnalysisResult.emotion, imageAnalysisResult.emotion);
  
    } catch (e) {
      console.error(e);
      return { error: 'An unexpected error occurred with the AI. Please try again.' };
    }
  }

export async function getChatbotResponse(messages: ChatbotMessage[]): Promise<string> {
  const validatedFields = chatInputSchema.safeParse({ messages });

  if (!validatedFields.success) {
    return 'There was an error with the chat input.';
  }

  try {
    const response = await moodChatbot({ history: validatedFields.data.messages });
    return response.response;
  } catch (e) {
    console.error(e);
    return 'Sorry, I had trouble connecting to the AI. Please try again in a moment.';
  }
}

import { ai } from '@/ai/genkit';
