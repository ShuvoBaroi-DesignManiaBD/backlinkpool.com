import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://backlinkpool.com'; // Adjust as needed
const SITE_NAME = 'BacklinkPool';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    let generatedContent = null;
    let error = null;

    // 1. Try OpenAI (Primary)
    if (OPENAI_API_KEY) {
      try {
        console.log('Attempting generation with OpenAI...');
        generatedContent = await generateWithOpenAI(prompt, OPENAI_API_KEY);
      } catch (e: any) {
        console.error('OpenAI generation failed:', e.message);
        // Continue to fallback if it's a quota or server error
        if (e.status === 429 || e.status >= 500 || e.code === 'insufficient_quota') {
           error = e;
        } else {
           // For client errors (400), we might want to stop, but let's try fallback anyway to be safe
           error = e;
        }
      }
    }

    // 2. Try OpenRouter (Fallback / Secondary)
    if (!generatedContent && OPENROUTER_API_KEY) {
      try {
        console.log('Attempting generation with OpenRouter (High Quality)...');
        // Try a high-quality model first
        generatedContent = await generateWithOpenRouter(prompt, OPENROUTER_API_KEY, 'openai/gpt-4o-mini');
      } catch (e: any) {
         console.error('OpenRouter High Quality generation failed:', e.message);
         
         // 3. Try OpenRouter Free Model (Tertiary Fallback)
         try {
            console.log('Attempting generation with OpenRouter (Free Model)...');
            // Use a free model as last resort
            generatedContent = await generateWithOpenRouter(prompt, OPENROUTER_API_KEY, 'google/gemini-2.0-flash-lite-preview-02-05:free');
         } catch (freeError: any) {
            console.error('OpenRouter Free generation failed:', freeError.message);
            error = freeError;
         }
      }
    }

    if (!generatedContent) {
      throw new Error(error?.message || 'Failed to generate content with all available providers');
    }

    return NextResponse.json(generatedContent);

  } catch (error: any) {
    console.error('Final Error generating content:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    );
  }
}

async function generateWithOpenAI(prompt: string, apiKey: string) {
  const openai = new OpenAI({ apiKey });
  
  const completion = await openai.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "You are a professional SEO content writer. Generate a high-quality article based on the user's prompt. Return the response in valid JSON format with the following keys: 'title' (string), 'keywords' (string, comma-separated), and 'content' (HTML string with h2, h3, p, ul, li tags)."
      },
      {
        role: "user",
        content: `Write an article about: ${prompt}`
      }
    ],
    model: "gpt-4o",
    response_format: { type: "json_object" },
  });

  const contentStr = completion.choices[0].message.content;
  if (!contentStr) throw new Error("No content generated from OpenAI");
  
  return JSON.parse(contentStr);
}

async function generateWithOpenRouter(prompt: string, apiKey: string, model: string) {
  const openai = new OpenAI({
    apiKey: apiKey,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": SITE_URL,
      "X-Title": SITE_NAME,
    }
  });

  const completion = await openai.chat.completions.create({
    model: model,
    messages: [
      {
        role: "system",
        content: "You are a professional SEO content writer. Generate a high-quality article based on the user's prompt. Return the response in valid JSON format with the following keys: 'title' (string), 'keywords' (string, comma-separated), and 'content' (HTML string with h2, h3, p, ul, li tags)."
      },
      {
        role: "user",
        content: `Write an article about: ${prompt}`
      }
    ],
    // Some models on OpenRouter support json_object, but not all.
    // It's safer to not enforce it strictly if we are using a mix of models, 
    // or we can wrap it in a try/catch.
    // For now, we will try to use it if the model supports it, but standard OpenRouter usage 
    // often relies on prompt instructions.
    // Let's rely on the system prompt instruction + JSON parsing logic.
    // response_format: { type: "json_object" }, 
  });

  const contentStr = completion.choices[0].message.content;
  if (!contentStr) throw new Error(`No content generated from OpenRouter (${model})`);

  // Clean up potential markdown code blocks if the model adds them (common with free models)
  const cleanedContent = contentStr.replace(/```json\n?|\n?```/g, '').trim();
  
  try {
      return JSON.parse(cleanedContent);
  } catch (e) {
      console.error("Failed to parse JSON from OpenRouter response:", contentStr);
      throw new Error("Invalid JSON response from AI provider");
  }
}
