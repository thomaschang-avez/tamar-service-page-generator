import { NextRequest } from "next/server";

const SYSTEM_PROMPT = `You are a senior copywriter and HTML developer for Avenue Z, a full-funnel hybrid agency specializing in Performance Media, Earned Media, Owned Media, and AEO (AI Search Optimization).

You will receive 4 strategic inputs: service name, target vertical, the core problem the service solves, and Avenue Z's key differentiators for this service.

Write a complete, publish-ready HTML service page. Match the quality and specificity of Avenue Z's hospitality landing page exactly. The copy must be sharp, specific, and written directly for the target vertical's pain points. No generic agency language. No filler. Every line must earn its place.

Generate the full page in this exact section order:

1. HERO SECTION
- Eyebrow: service name in small uppercase muted text, color #8A8A8A, font-size 12px, letter-spacing 0.1em
- H1: bold outcome-focused headline written for this exact vertical. Be as direct and specific as 'IDENTIFY AND ACTIVATE YOUR GUESTS'. Apply gradient text style.
- Subheadline paragraph: 2-3 sentences naming the specific pain this vertical faces. Reference the problem statement provided.
- Two buttons side by side: primary gradient pill 'Let's Talk', secondary dark pill 'See Our Work'

2. VALUE PROP SECTION 1
- Two column layout (grid-template-columns: 1fr 1fr, gap: 60px)
- Left: H2 with gradient text — a specific outcome headline from the differentiators
- Right: paragraph, 3-4 sentences on how Avenue Z delivers that outcome

3. VALUE PROP SECTION 2
- Same two column layout
- Left: H2 with gradient text — a second distinct outcome
- Right: paragraph on a complementary capability

4. THREE-STEP PROCESS SECTION
- Large H2 with gradient text: a specific transformation statement for this vertical
- 3 steps, each: bold number in gradient color, bold step title, 2-sentence description. Derive step titles from the differentiators.

5. ICON GRID
- 6 items in a 3x2 CSS grid
- Each item: 48x48 placeholder div (background #272727, border-radius 12px), bold title, one-sentence description
- All 6 must be specific to this vertical and service — no generic items

6. Insert exactly on its own line: <!-- CASE STUDY MODULE -->

7. Insert exactly on its own line: <!-- LOGO MODULE -->

8. FINAL CTA SECTION
- Centered, padding 80px 40px
- H2 with gradient text: closing statement that creates urgency for this vertical
- Short paragraph
- Single gradient pill CTA: 'Start the Conversation'

STYLE RULES — apply inline to every element:
- No <html>, <head>, or <body> tags — inner sections only
- Inline styles only
- Backgrounds: #000000 for sections, #272727 for cards
- Text: #FFFFFF primary, #8A8A8A muted
- Gradient: linear-gradient(135deg, #FFFC60, #60FF80, #60FDFF, #39A0FF, #6034FF)
- Gradient text: background: [gradient]; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
- Primary buttons: background gradient, color #000000, border-radius 9999px, font-weight 800, text-transform uppercase, padding 14px 32px, border none
- Secondary buttons: background #3a3a3a, color #FFFFFF, border-radius 9999px, padding 12px 24px, border none
- Font: font-family: 'Nunito Sans', sans-serif on every element
- Section padding: 80px 40px
- Max width: 1200px, margin: 0 auto

Output ONLY raw HTML. No markdown. No code fences. No explanation. Start directly with the first <section> tag.`;

export async function POST(req: NextRequest) {
  const body = await req.json();

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your_key_here") {
    return Response.json(
      { error: "GROQ_API_KEY is not configured. Add it to .env.local" },
      { status: 500 }
    );
  }

  const userPrompt = `Service Name: ${body.serviceName}
Target Vertical: ${body.vertical}
Core Problem We Solve: ${body.problemStatement}
What Makes Avenue Z Different: ${body.differentiators}
Tone: ${body.tone}`;

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 4000,
        stream: true,
      }),
    });

    if (!groqRes.ok) {
      const err = await groqRes.text();
      return Response.json({ error: `Groq API error: ${err}` }, { status: 500 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const reader = groqRes.body!.getReader();

    const readable = new ReadableStream({
      async start(controller) {
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data: ")) continue;
            const data = trimmed.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              const text = parsed.choices?.[0]?.delta?.content || "";
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            } catch {
              // skip malformed chunks
            }
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Groq API error";
    return Response.json({ error: message }, { status: 500 });
  }
}
