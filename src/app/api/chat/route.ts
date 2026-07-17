import { chatBotResponse } from '@/lib/ai';
import { getErrorMessage } from '@/lib/errors';
import { NextResponse } from 'next/server';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Map standard chat history format to Gemini format
    // e.g. { role: 'user' | 'assistant', content: string } -> { role: 'user' | 'model', parts: [{ text: string }] }
    const geminiMessages = (messages as ChatMessage[]).map((msg) => ({
      role: (msg.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
      parts: [{ text: msg.content }],
    }));

    const responseText = await chatBotResponse(geminiMessages);

    return NextResponse.json({ text: responseText });
  } catch (error: unknown) {
    console.error('Error in chat API route:', error);
    return NextResponse.json({ error: getErrorMessage(error, 'Chatbot failed') }, { status: 500 });
  }
}
