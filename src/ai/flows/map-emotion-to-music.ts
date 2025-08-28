'use server';
/**
 * @fileOverview Maps detected emotions to relevant musical genres and moods.
 *
 * - mapEmotionToMusic - A function that handles the mapping of emotions to music.
 * - MapEmotionToMusicInput - The input type for the mapEmotionToMusic function.
 * - MapEmotionToMusicOutput - The return type for the mapEmotionToMusic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MapEmotionToMusicInputSchema = z.object({
  emotion: z.string().describe('The emotion detected from the user input.'),
});
export type MapEmotionToMusicInput = z.infer<typeof MapEmotionToMusicInputSchema>;

const MapEmotionToMusicOutputSchema = z.object({
  genre: z.string().describe('The recommended music genre for the given emotion.'),
  mood: z.string().describe('The recommended mood for the given emotion.'),
});
export type MapEmotionToMusicOutput = z.infer<typeof MapEmotionToMusicOutputSchema>;

export async function mapEmotionToMusic(input: MapEmotionToMusicInput): Promise<MapEmotionToMusicOutput> {
  return mapEmotionToMusicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mapEmotionToMusicPrompt',
  input: {schema: MapEmotionToMusicInputSchema},
  output: {schema: MapEmotionToMusicOutputSchema},
  prompt: `You are a music expert who knows which music genres and moods are best suited for different emotions.

  Based on the detected emotion, recommend a suitable music genre and mood.

  Emotion: {{{emotion}}}
  `,
});

const mapEmotionToMusicFlow = ai.defineFlow(
  {
    name: 'mapEmotionToMusicFlow',
    inputSchema: MapEmotionToMusicInputSchema,
    outputSchema: MapEmotionToMusicOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
