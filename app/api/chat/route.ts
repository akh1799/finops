import { NextRequest } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function POST(req: NextRequest) {
  const { data } = await req.json();

  // system prompt keeps things predictable
  const messages = [
    { role: "system", content: "You are a helpful data assistant." },
    { role: "user", content: `Given this input, produce a concise summary:\n\n${data}` }
  ];

  const chat = await openai.chat.completions.create({
    model: "gpt-4o-mini", // choose what you have access to
    messages,
    temperature: 0.2,
  });

  const output = chat.choices[0]?.message?.content ?? "";
  return new Response(JSON.stringify({ output }), {
    headers: { "Content-Type": "application/json" },
  });
}
