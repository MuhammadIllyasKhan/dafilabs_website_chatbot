import { NextResponse } from "next/server";

// The n8n Chat Trigger production webhook URL (server-side only, not exposed to browser)
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || "";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, history, sessionId } = body;

    if (!message?.trim()) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // If no n8n webhook URL is configured, return a helpful notice
    if (!N8N_WEBHOOK_URL) {
      return NextResponse.json(
        {
          error:
            "N8N_WEBHOOK_URL is not set. Add it to your .env.local file and restart the dev server.",
        },
        { status: 503 }
      );
    }

    // Build a stable session ID from request headers or fall back to a timestamp-based ID
    const resolvedSessionId =
      sessionId ||
      req.headers.get("x-session-id") ||
      `session-${Date.now()}`;

    // n8n Chat Trigger expects: { chatInput: string, sessionId: string }
    // Optionally pass conversation history if your n8n workflow uses it
    const n8nPayload: Record<string, unknown> = {
      chatInput: message,
      sessionId: resolvedSessionId,
    };

    // Include history if the workflow needs context
    if (Array.isArray(history) && history.length > 0) {
      n8nPayload.history = history;
    }

    // Forward the request to n8n
    const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(n8nPayload),
      // 30-second timeout — n8n AI agents can be slow
      signal: AbortSignal.timeout(30_000),
    });

    const responseText = await n8nResponse.text();

    if (!n8nResponse.ok) {
      console.error(
        `n8n returned ${n8nResponse.status}: ${responseText.slice(0, 500)}`
      );
      // Surface a friendly message with n8n's hint if available
      let hint = "";
      try {
        const parsed = JSON.parse(responseText);
        hint = parsed.hint || parsed.message || "";
      } catch {
        // not JSON
      }
      return NextResponse.json(
        {
          error: `n8n webhook returned ${n8nResponse.status}. ${
            hint
              ? hint
              : n8nResponse.status === 404
              ? "Make sure your n8n workflow is ACTIVATED (toggle in top-right of the n8n editor)."
              : "Check your n8n workflow logs for details."
          }`,
        },
        { status: n8nResponse.status }
      );
    }

    // Parse and return n8n's response
    let data: unknown;
    try {
      data = JSON.parse(responseText);
    } catch {
      // n8n sometimes returns plain text — wrap it in the expected format
      return NextResponse.json({ output: responseText });
    }

    // Log the raw response for debugging (visible in dev server console)
    console.log("[n8n raw response]", JSON.stringify(data).slice(0, 500));

    // n8n can return: an object OR an array of objects — normalise to a single record
    const record: Record<string, unknown> = Array.isArray(data)
      ? (data[0] as Record<string, unknown>) ?? {}
      : (data as Record<string, unknown>);

    // n8n AI Agent returns { output: "..." }
    // Other setups may use: text, message, response, answer, reply
    const output =
      (record.output as string) ||
      (record.text as string) ||
      (record.message as string) ||
      (record.response as string) ||
      (record.answer as string) ||
      (record.reply as string) ||
      // Handle nested: { data: { output: "..." } }
      ((record.data as Record<string, unknown>)?.output as string) ||
      // Last resort: stringify whatever came back
      JSON.stringify(record);

    return NextResponse.json({ output });
  } catch (error: unknown) {
    // Handle timeout
    if (error instanceof Error && error.name === "TimeoutError") {
      console.error("n8n webhook timed out after 30s");
      return NextResponse.json(
        {
          error:
            "The n8n workflow took too long to respond (>30s). This can happen on the first run when n8n wakes up. Please try again.",
        },
        { status: 504 }
      );
    }

    console.error("Chat proxy error:", error);
    return NextResponse.json(
      { error: "Failed to reach the n8n webhook. Check your server logs." },
      { status: 500 }
    );
  }
}
