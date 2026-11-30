export interface AiChatMessage {
  role: string;
  content: string;
}

export interface StreamChatWithFallbackOptions {
  messages: AiChatMessage[];
  ollamaModel?: string;
  fallbackText: string | ((lastUserMessage: string) => string);
  ollamaTimeoutMs?: number;
  fallbackDelayMs?: number;
  fallbackChunkChars?: number;
}


/**
 * Preferred provider in production: Anthropic Messages API (set ANTHROPIC_API_KEY
 * and optionally CHAT_MODEL). Returns null when not configured or on any
 * failure so the caller falls through to Ollama and then the grounded fallback.
 */
async function streamAnthropic(messages: AiChatMessage[]): Promise<Response | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const convo = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
  // Messages API requires the first turn to be from the user and strict alternation.
  const cleaned: { role: string; content: string }[] = [];
  for (const m of convo) {
    if (cleaned.length === 0 && m.role !== "user") continue;
    const last = cleaned[cleaned.length - 1];
    if (last && last.role === m.role) last.content += "\n" + m.content;
    else cleaned.push({ ...m });
  }
  if (cleaned.length === 0) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.CHAT_MODEL || "claude-haiku-4-5",
        max_tokens: 450,
        temperature: 0.2,
        stream: true,
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages: cleaned,
      }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) return null;
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";
    let emitted = "";
    const stream = new ReadableStream({
      async start(controller2) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              if (!line.startsWith("data:")) continue;
              try {
                const evt = JSON.parse(line.slice(5).trim());
                const t = evt?.delta?.type === "text_delta" ? evt.delta.text : "";
                if (t) {
                  emitted += t;
                  // Abort if the model starts echoing prompt internals.
                  if (/HARD RULES|## STYLE|VISITOR CONTEXT/.test(emitted)) {
                    controller2.enqueue(encoder.encode("\n\nI can only help with WYZ Design topics."));
                    controller2.close();
                    return;
                  }
                  controller2.enqueue(encoder.encode(t));
                }
              } catch {}
            }
          }
        } catch {}
        controller2.close();
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Transfer-Encoding": "chunked", "Cache-Control": "no-store" },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tries Ollama chat streaming first (Shadow PC GPU tunnel), bounded by a hard
 * timeout so an unreachable/slow tunnel can't stall the request up to Vercel's
 * maxDuration before the reliable fallback runs. When Ollama fails, times out,
 * or returns no body, streams a locally generated response with a typing
 * animation. Both phases respond as text/plain chunked streaming.
 */
export async function streamChatWithFallback(opts: StreamChatWithFallbackOptions): Promise<Response> {
  const ollamaUrl = process.env.OLLAMA_URL || "http://localhost:11435";
  const ollamaModel = opts.ollamaModel || "deepseek-coder:6.7b";
  const ollamaTimeoutMs = opts.ollamaTimeoutMs ?? 3500;
  const fallbackDelayMs = opts.fallbackDelayMs ?? 15;
  const fallbackChunkChars = opts.fallbackChunkChars ?? 3;

  const anthropic = await streamAnthropic(opts.messages);
  if (anthropic) return anthropic;

  try {
    const ollamaController = new AbortController();
    const ollamaTimeout = setTimeout(() => ollamaController.abort(), ollamaTimeoutMs);
    let ollamaRes: Response;
    try {
      ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollamaModel,
          messages: opts.messages,
          stream: true,
        }),
        signal: ollamaController.signal,
      });
    } finally {
      clearTimeout(ollamaTimeout);
    }

    if (ollamaRes.ok && ollamaRes.body) {
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const reader = ollamaRes.body.getReader();

      const stream = new ReadableStream({
        async start(controller) {
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              const chunk = decoder.decode(value, { stream: true });
              const lines = chunk.split("\n").filter(Boolean);
              for (const line of lines) {
                try {
                  const parsed = JSON.parse(line);
                  if (parsed.message?.content) {
                    controller.enqueue(encoder.encode(parsed.message.content));
                  }
                } catch {}
              }
            }
          } catch {}
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Transfer-Encoding": "chunked",
        },
      });
    }
  } catch {}

  const lastMsg = opts.messages[opts.messages.length - 1];
  const lastUser = lastMsg?.content?.toLowerCase() || "";
  const response =
    typeof opts.fallbackText === "function" ? opts.fallbackText(lastUser) : opts.fallbackText;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      let i = 0;
      const interval = setInterval(() => {
        if (i < response.length) {
          controller.enqueue(encoder.encode(response.slice(i, i + fallbackChunkChars)));
          i += fallbackChunkChars;
        } else {
          clearInterval(interval);
          controller.close();
        }
      }, fallbackDelayMs);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Transfer-Encoding": "chunked",
    },
  });
}
