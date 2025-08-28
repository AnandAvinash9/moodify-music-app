'use server';
/**
 * @fileOverview A mood-enhancing chatbot AI agent.
 *
 * - moodChatbot - A function that handles the chatbot conversation.
 * - ChatbotInput - The input type for the moodChatbot function.
 * - ChatbotOutput - The return type for the moodChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
    role: z.enum(['user', 'model']),
    text: z.string(),
});
export type ChatbotMessage = z.infer<typeof MessageSchema>;

const ChatbotInputSchema = z.object({
  history: z.array(MessageSchema),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s response to the user.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

export async function moodChatbot(input: ChatbotInput): Promise<ChatbotOutput> {
  return moodChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'moodChatbotPrompt',
  input: {schema: ChatbotInputSchema},
  output: {schema: ChatbotOutputSchema},
  prompt: `You are a caring and supportive chatbot named 'Moodie'. Your goal is to help users enhance their mood.
  You are friendly, empathetic, and encouraging. You should listen to the user and respond with helpful advice,
  positive affirmations, or just a gentle conversation to make them feel better.

  Act like a human, be conversational, and avoid being too robotic. Keep your responses concise and easy to read. Use emojis where appropriate to convey warmth and friendliness.

  Here is the conversation history:
  {{#each history}}
  {{#if (eq role 'user')}}
  User: {{{text}}}
  {{else}}
  Moodie: {{{text}}}
  {{/if}}
  {{/each}}
  `,
});

const moodChatbotFlow = ai.defineFlow(
  {
    name: 'moodChatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
