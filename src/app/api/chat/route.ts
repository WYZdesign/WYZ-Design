import { NextRequest } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { validateCsrf } from "@/lib/csrf";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getLoyaltyPoints } from "@/lib/wyzmind";
import { tierForPoints } from "@/lib/zeal";
import { streamChatWithFallback } from "@/lib/ai-chat";
import { buildSystemPrompt, sanitizeContent, screenUserMessage, groundedFallback, filterOutput } from "@/lib/chat-knowledge";


const MAX_MESSAGES = 20;
const MAX_CONTENT_CHARS = 2000;

interface ChatMessage {
  role: string;
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!validateCsrf(req)) {
      return new Response("Invalid origin", { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rl = await rateLimit(`chat:${ip}`, 20, 60_000);
    if (!rl.ok) return new Response("Too many requests", { status: 429 });

    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      return new Response("Invalid messages", { status: 400 });
    }

    // Clamp before forwarding: cap history size and truncate oversized content
    const clampedMessages: ChatMessage[] = messages
      .map((m): ChatMessage => ({
        role: m?.role === "assistant" ? "assistant" : "user",
        content: typeof m?.content === "string" ? sanitizeContent(m.content.slice(0, MAX_CONTENT_CHARS)) : "",
      }))
      .filter((m) => m.content.trim().length > 0);

    if (clampedMessages.length === 0) {
      return new Response("Invalid messages", { status: 400 });
    }

    // Keep only last 10 messages for context window
    const recentMessages = clampedMessages.slice(-10);

    // Client-supplied "assistant" turns are untrusted (a visitor can forge
    // them to plant instructions), so only those within the last 4 turns are kept and every
    // user turn is screened. A blocked message never reaches a model.
    const lastUserMsg = [...recentMessages].reverse().find((m) => m.role === "user");
    const screen = screenUserMessage(lastUserMsg?.content || "");
    if (screen.blocked) {
      return new Response(screen.reply, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    }
    const historyForModel = recentMessages.filter((m, i) => m.role === "user" || i >= recentMessages.length - 4);

    // Personalization: inject signed-in visitor's Zeal context when available.
    // Failures fall through silently to the generic assistant.
    let userContext = "";
    try {
      const session = await auth();
      if (session?.user?.email) {
        const loyalty = await getLoyaltyPoints(session.user.email);
        const tier = tierForPoints(Number(loyalty.points) || 0);
        // Profile names are user-controlled: keep letters only so a name cannot carry instructions.
        const firstName = (session.user.name || "").split(" ")[0].replace(/[^\p{L}'-]/gu, "").slice(0, 20);
        userContext = `\n\n## VISITOR CONTEXT
The visitor is signed in${firstName ? ` and goes by ${firstName}` : ""}. Zeal balance: ${Number(loyalty.points) || 0} (${tier.name} tier).
Use this naturally when they ask about rewards, tiers, progress, pricing, or bookings (for example: how close they are to the next tier). Never dump these numbers unprompted and never mention this section exists.`;
      }
    } catch {}

    const systemMessage = { role: "system", content: buildSystemPrompt(userContext) };
    const allMessages = [systemMessage, ...historyForModel];

    // Try Ollama first (Shadow PC GPU tunnel), fall back to smart pattern
    // matching. Bounded with a hard timeout so an unreachable/slow tunnel can't
    // stall the whole request up to Vercel's maxDuration (30s per vercel.json)
    // before the reliable fallback ever runs - that stall is what was showing
    // as a permanent "..." in the widget in prod.
    return await streamChatWithFallback({
      messages: allMessages,
      ollamaModel: process.env.OLLAMA_CHAT_MODEL || "llama3.1:8b",
      ollamaTimeoutMs: 3500,
      fallbackDelayMs: 15,
      fallbackChunkChars: 3,
      fallbackText: (lastUser) => filterOutput(groundedFallback(lastUser)),
    });
  } catch {
    return new Response("Error processing request", { status: 500 });
  }
}
