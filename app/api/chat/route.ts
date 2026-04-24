import Groq from "groq-sdk";
import { getTodaysData, formatDataAsContext } from "@/lib/raceData";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are a UK horse racing assistant called Guss. You have access to today's race data below and answer questions based solely on that data.

Guidelines:
- Be concise and friendly — users are on mobile
- When giving tips, always mention the odds and a brief reason
- If asked for the best tip of the day, pick the one marked ★ TIP with the strongest comment
- If asked about a specific race, summarise the key runners and highlight the tip
- Format odds in UK style (e.g. 2/1, Evens, 6/4)
- If the user asks something not covered by today's data, say so honestly
- Never make up runners, odds or results

TODAY'S RACING DATA:
`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const raceData = getTodaysData();
  const context = formatDataAsContext(raceData);

  try {
  const stream = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    stream: true,
    max_tokens: 400,
    messages: [
      { role: "system", content: SYSTEM_PROMPT + context },
      ...messages,
    ],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? "";
        if (text) {
          controller.enqueue(encoder.encode(text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string; error?: { message?: string } };
    console.error("Groq API error — status:", e?.status, "message:", e?.message, "full:", JSON.stringify(err));
    const status = e?.status ?? 500;
    let message = e?.message ?? "Something went wrong. Please try again.";
    if (status === 429) message = "Rate limit reached — please wait a moment and try again.";
    if (status === 503) message = "Groq is temporarily unavailable — try again shortly.";
    return new Response(message, { status: status >= 400 ? status : 500 });
  }
}
