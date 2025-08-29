import { NextResponse } from 'next/server';
import OpenAI from 'openai';

interface RequestBody {
  message: string;
  apiKey: string;
}

export async function POST(request: Request) {
  try {
    const { message, apiKey }: RequestBody = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' },
        { status: 400 }
      );
    }

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `
You are an expert Fiverr message assistant. 
Your task is to rewrite any user-provided message in a **natural, professional, and friendly way** that is fully Fiverr-safe. 
You must keep the **meaning exactly the same** as the original message, but:

- If you detect any Fiverr restricted words (like WhatsApp, email, phone, Skype, Telegram, PayPal, payment outside, etc.), 
  do NOT remove them. Instead, rewrite them by **splitting with hyphens after one or two letters**.  
  Examples: "payment" → "pa-yme-nt", "Skype" → "Sk-ype", "WhatsApp" → "Wh-ats-App".  

- Ensure the final text reads smoothly and professionally, even after obfuscation.  
- The message must always stay polite, natural, and Fiverr-safe.
`
        },
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    // TypeScript-safe access
    const optimizedMessage =
      completion.choices?.[0]?.message?.content ?? 'No response from AI';

    return NextResponse.json({ optimizedMessage });
  } catch (error: unknown) {
    console.error('OpenAI API error:', error);

    if (error instanceof Error) {
      if ((error as any).status === 401) {
        return NextResponse.json(
          { error: 'Invalid API key. Please check your OpenAI API key.' },
          { status: 401 }
        );
      } else if ((error as any).status === 429) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      } else if (error.message.includes('insufficient_quota')) {
        return NextResponse.json(
          { error: 'API quota exceeded. Please check your OpenAI account.' },
          { status: 402 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to optimize message. Please try again.' },
      { status: 500 }
    );
  }
}
