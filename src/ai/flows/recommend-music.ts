'use server';
/**
 * @fileOverview A music recommendation AI agent that uses tools.
 *
 * - recommendMusic - A function that handles the music recommendation process.
 * - RecommendMusicInput - The input type for the recommendMusic function.
 * - RecommendMusicOutput - The return type for the recommendMusic function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { songs } from '@/lib/music-data';

const findMusicByGenre = ai.defineTool(
    {
      name: 'findMusicByGenre',
      description: 'Returns a list of songs for a given genre.',
      inputSchema: z.object({
        genre: z.string().describe('The genre of music to search for.'),
      }),
      outputSchema: z.array(z.string()).describe('A list of song titles.'),
    },
    async (input) => {
      console.log(`[recommend-music] Searching for genre: ${input.genre}`);
      const matchingSongs = songs
        .filter((song) => song.genre.toLowerCase() === input.genre.toLowerCase())
        .map((song) => song.title);
      return matchingSongs;
    }
  );
  
  const findMusicByMood = ai.defineTool(
    {
      name: 'findMusicByMood',
      description: 'Returns a list of songs for a given mood.',
      inputSchema: z.object({
        mood: z.string().describe('The mood of music to search for.'),
      }),
      outputSchema: z.array(z.string()).describe('A list of song titles.'),
    },
    async (input) => {
      console.log(`[recommend-music] Searching for mood: ${input.mood}`);
      const matchingSongs = songs
        .filter((song) => song.mood.toLowerCase() === input.mood.toLowerCase())
        .map((song) => song.title);
      return matchingSongs;
    }
  );

const RecommendMusicInputSchema = z.object({
  emotion: z.string().describe('The emotion detected from the user input.'),
  timeOfDay: z.enum(['day', 'night']).describe('The time of day, either day or night.'),
});
export type RecommendMusicInput = z.infer<typeof RecommendMusicInputSchema>;

const RecommendMusicOutputSchema = z.object({
  genre: z.string().describe('The recommended music genre for the given emotion.'),
  mood: z.string().describe('The recommended mood for the given emotion.'),
  playlist: z.array(z.string()).describe('A list of 5 recommended song titles.'),
});
export type RecommendMusicOutput = z.infer<typeof RecommendMusicOutputSchema>;

export async function recommendMusic(input: RecommendMusicInput): Promise<RecommendMusicOutput> {
  return recommendMusicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendMusicPrompt',
  input: {schema: RecommendMusicInputSchema},
  output: {schema: RecommendMusicOutputSchema},
  tools: [findMusicByGenre, findMusicByMood],
  prompt: `You are a music recommendation expert. Your goal is to create a playlist of 5 songs for the user based on their emotion and the time of day.

  1.  First, determine a suitable music genre and mood for the detected emotion: {{{emotion}}}. Take into account the time of day: {{{timeOfDay}}}. For example, 'night' might suggest calmer genres, while 'day' could be more energetic.
  2.  Next, use the tools provided (findMusicByGenre or findMusicByMood) to find songs. You can use one or both tools to gather enough songs.
  3.  Finally, select exactly 5 songs from the results to create the final playlist.
  4.  Return the genre, mood, and the final playlist of 5 songs.
  `,
});

const recommendMusicFlow = ai.defineFlow(
  {
    name: 'recommendMusicFlow',
    inputSchema: RecommendMusicInputSchema,
    outputSchema: RecommendMusicOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
