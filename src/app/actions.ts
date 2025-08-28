
'use server';

import { z } from 'zod';
import { analyzeSentiment } from '@/ai/flows/analyze-sentiment';
import { mapEmotionToMusic } from '@/ai/flows/map-emotion-to-music';
import { songs, type Song } from '@/lib/music-data';

const inputSchema = z.object({
  text: z.string().min(10, { message: 'Please enter a little more about how you feel.' }),
});

export interface ActionState {
  songs?: Song[];
  error?: string;
  genre?: string;
  mood?: string;
}

const emotionMap: { [key: string]: string } = {
  positive: 'happy',
  negative: 'sad',
  neutral: 'chill',
};

export async function getMusicRecommendations(prevState: ActionState, formData: FormData): Promise<ActionState> {
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network latency

  const validatedFields = inputSchema.safeParse({
    text: formData.get('text'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.text?.[0],
    };
  }

  try {
    const sentimentResult = await analyzeSentiment({ text: validatedFields.data.text });
    const mappedEmotion = emotionMap[sentimentResult.sentiment] || 'chill';

    const musicMapping = await mapEmotionToMusic({ emotion: mappedEmotion });

    // Simple recommendation: filter by genre OR mood, prioritizing genre.
    let recommendedSongs = songs.filter(
      song => song.genre.toLowerCase() === musicMapping.genre.toLowerCase()
    );

    if (recommendedSongs.length < 6) {
        const moodSongs = songs.filter(
            song => song.mood.toLowerCase() === musicMapping.mood.toLowerCase() && !recommendedSongs.find(rs => rs.id === song.id)
        );
        recommendedSongs = [...recommendedSongs, ...moodSongs];
    }
    
    if (recommendedSongs.length === 0) {
      // If still no songs, broaden search to just mood
      recommendedSongs = songs.filter(
        song => song.mood.toLowerCase() === musicMapping.mood.toLowerCase()
      );
    }
    
    if (recommendedSongs.length === 0) {
      return { error: "Couldn't find any songs for your mood. Try expressing yourself differently!" };
    }

    const shuffled = recommendedSongs.sort(() => 0.5 - Math.random());
    const selectedSongs = shuffled.slice(0, 8);


    return { songs: selectedSongs, genre: musicMapping.genre, mood: musicMapping.mood };

  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred with the AI. Please try again.' };
  }
}
