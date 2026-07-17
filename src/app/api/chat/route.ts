import { chatBotResponse } from '@/lib/ai';
import { NextResponse } from 'next/server';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function isChatMessage(message: unknown): message is ChatMessage {
  if (!message || typeof message !== 'object') return false;
  const candidate = message as { role?: unknown; content?: unknown };
  return (
    (candidate.role === 'user' || candidate.role === 'assistant') &&
    typeof candidate.content === 'string'
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Chatbot failed';
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: unknown };
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || !messages.every(isChatMessage)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Map standard chat history format to Gemini format
    // e.g. { role: 'user' | 'assistant', content: string } -> { role: 'user' | 'model', parts: [{ text: string }] }
    const geminiMessages = messages.map((msg) => ({
      role: (msg.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
      parts: [{ text: msg.content }],
    }));

    const responseText = await chatBotResponse(geminiMessages);

    return NextResponse.json({ text: responseText });
  } catch (error: unknown) {
    console.error('Error in chat API route:', error);
    return NextResponse.json({ error: getErrorMessage(error) }, { status: 500 });
  }
}
