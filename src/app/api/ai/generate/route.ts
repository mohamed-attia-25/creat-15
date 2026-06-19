import { NextResponse } from "next/server";
import OpenAI from "openai";

function buildMockResult(action: string, text: string, tone?: string) {
  const trimmed = text.trim();
  const excerpt = trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed;

  if (action === "summarize") {
    return {
      result:
        `Here’s a concise reflection of your note:\n\n“${excerpt}”\n\nThe entry captures a thoughtful, personal moment and highlights a clear emotional arc.`,
    };
  }

  if (action === "continue") {
    return {
      result:
        `I can see where this is going.\n\n${excerpt}\n\nWhat if you added: “I’m realizing that this moment matters because it reminded me that growth often begins with quiet patience.”`,
    };
  }

  if (action === "fix") {
    return {
      result:
        `Here’s a polished version in a ${tone || "professional and warm"} tone:\n\n${trimmed.replace(/\s+/g, " ")}`,
    };
  }

  return {
    mood: "Reflective",
    emoji: "🌙",
    theme: "Calm Evening",
    insight: "Your words suggest a thoughtful, introspective mood with a quiet sense of clarity.",
  };
}

export async function POST(request: Request) {
  const { action, text, tone } = await request.json();

  if (!text || !action) {
    return NextResponse.json(
      { error: "Missing action or text content." },
      { status: 400 }
    );
  }

  const useMockAI =
    !process.env.OPENAI_API_KEY ||
    process.env.OPENAI_API_KEY.includes("your") ||
    process.env.OPENAI_API_KEY === "demo-key";

  if (useMockAI) {
    return NextResponse.json(buildMockResult(action, text, tone));
  }

  let prompt = "";

  switch (action) {
    case "summarize":
      prompt = `Summarize the following journal entry in a concise, reflective way:\n\n${text}`;
      break;
    case "continue":
      prompt = `Continue this journal entry in a warm, thoughtful tone. Keep the voice natural and expressive:\n\n${text}`;
      break;
    case "fix":
      prompt = `Rewrite the following text to improve grammar and style. Match the requested tone: ${tone || "professional and polished"}.\n\n${text}`;
      break;
    case "mood":
      prompt = `Analyze the emotional tone of this journal entry and return a JSON object with: mood, emoji, theme, and a one-line insight.\n\n${text}`;
      break;
    default:
      prompt = `Help improve this writing:\n\n${text}`;
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!,
    });
    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: prompt,
    });

    const output = response.output_text || "";

    if (action === "mood") {
      const parsed = JSON.parse(output);
      return NextResponse.json(parsed);
    }

    return NextResponse.json({ result: output });
  } catch (error) {
    console.error(error);
    return NextResponse.json(buildMockResult(action, text, tone));
  }
}
