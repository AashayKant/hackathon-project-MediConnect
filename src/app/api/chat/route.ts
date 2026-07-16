import { chatBotResponse } from '@/lib/ai';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Map standard chat history format to Gemini format
    // e.g. { role: 'user' | 'assistant', content: string } -> { role: 'user' | 'model', parts: [{ text: string }] }
    const geminiMessages = messages.map((msg: any) => ({
      role: (msg.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
      parts: [{ text: msg.content }],
    }));

    const responseText = await chatBotResponse(geminiMessages);

    return NextResponse.json({ text: responseText });
  } catch (error: any) {
    console.error('Error in chat API route:', error);
    return NextResponse.json({ error: error.message || 'Chatbot failed' }, { status: 500 });
  }
}
