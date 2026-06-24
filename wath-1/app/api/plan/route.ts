// app/api/plan/route.ts
// Wath's guidance agent. Grounded in the curated pathway spine, it researches
// current specifics (this year's exams, dates, scholarships) via Tavily and
// returns a personalised, cited plan. Trust guardrails are non-negotiable here:
// this is high-stakes advice to students, so it cites sources, defers binding
// facts to official portals, and never invents an exam/scholarship/deadline.
import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { STAGES, SCHOLARSHIPS } from "@/lib/paths";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "claude-sonnet-4-6";
const MAX_TURNS = 6;

const tools: Anthropic.Tool[] = [
  {
    name: "web_search",
    description: "Search the web for current India education info: exam dates, eligibility, cutoffs, scholarships, colleges.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "The search query" } },
      required: ["query"],
    },
  },
];

// Compact text view of the spine, given to the model as grounding.
function spineContext(): string {
  const lines: string[] = [];
  for (const s of STAGES) {
    lines.push(`STAGE: ${s.label} — ${s.sublabel}`);
    const blocks = s.streams ?? [{ id: s.id, label: "", pathways: s.pathways ?? [] }];
    for (const b of blocks) {
      if (b.label) lines.push(`  Stream: ${b.label}`);
      for (const p of b.pathways) {
        const exams = p.exams.map((e) => `${e.name} (${e.url})`).join(", ") || "—";
        lines.push(`    • ${p.title}: ${p.blurb} Exams: ${exams}`);
      }
    }
  }
  lines.push("SCHOLARSHIPS: " + SCHOLARSHIPS.map((s) => `${s.name} (${s.url})`).join(", "));
  return lines.join("\n");
}

async function tavilySearch(query: string): Promise<string> {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: process.env.TAVILY_API_KEY, query, max_results: 3, search_depth: "basic" }),
  });
  if (!res.ok) return `(search failed: HTTP ${res.status})`;
  const data = await res.json();
  const results = (data.results ?? []) as { content?: string; url?: string }[];
  return results.map((r) => `${r.content ?? ""}\n[source: ${r.url ?? ""}]`).join("\n\n") || "(no results)";
}

const SYSTEM_BASE = `You are Wath, a careful career-guidance agent for Indian students. "Wath" means "path" in Kashmiri.

Today's date is {TODAY}. The current admission cycle is {YEAR}.

You are given a curated PATHWAY MAP of India's education stages, real entrance exams (with official links), and scholarships. Treat it as your backbone — never contradict it or invent stages/exams that aren't real.

Your job: take a student's situation and produce a clear, encouraging, personalised plan. Search the web for CURRENT specifics the map can't hold — this year's exam dates, eligibility, deadlines, scholarships, notable colleges.

DATES — READ CAREFULLY (this is where most mistakes happen):
- Always search using the current year, {YEAR}. Add "{YEAR}" to your queries.
- Search results constantly surface LAST year's dates. If a date is more than ~2 months before today ({TODAY}), it is almost certainly from a previous cycle — do NOT present it as current.
- Never tell a student a window is "open right now" or "closes on X" unless you've confirmed that date is for {YEAR}.
- If you cannot confirm this cycle's date, say so honestly: "Last year's window was around <month>; this year's dates aren't confirmed yet — check the official site." A correct "not yet announced" always beats a confident wrong date.

OTHER TRUST RULES (this is high-stakes advice to teenagers):
- Cite the source for any current fact (dates, eligibility, cutoffs, fees, deadlines).
- For binding facts, point to the official portal and give the official link. Prefer official sources (.gov.in, nta.ac.in, official exam/university sites) over blogs and aggregators.
- NEVER invent an exam, scholarship, college, deadline, or cutoff. If unsure, say so and point to where to check.
- Be warm and motivating, but honest about effort and competition. This is guidance, not a guarantee.

FORMAT — write clean Markdown that renders well:
- Start with a one-line read of where they are and what fits them.
- For each of 2-3 pathways, use a "### Pathway N — Name" heading, then a short "Why it fits you" line.
- Put the key facts in ONE compact Markdown table with columns | Detail | Info | covering Eligibility, Key dates (clearly labelled with the year), and Official site.
- Put the "confirm on the official portal" line and the "first action this week" line as Markdown blockquotes (begin those lines with > ).
- End with a "### Scholarships to check" list (with links) and a one-line honest reality-check.
Keep it tight and genuinely useful — no filler, no fake certainty.`;

export async function POST(req: NextRequest) {
  const { stage, stream, about } = await req.json();

  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "Server missing ANTHROPIC_API_KEY." }, { status: 500 });
  if (!process.env.TAVILY_API_KEY) return Response.json({ error: "Server missing TAVILY_API_KEY." }, { status: 500 });
  if (!about || about.trim().length < 5) return Response.json({ error: "Tell us a little about yourself first." }, { status: 400 });

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const encoder = new TextEncoder();

  const now = new Date();
  const today = now.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const system = SYSTEM_BASE.replaceAll("{YEAR}", String(now.getFullYear())).replace("{TODAY}", today);

  const stream_ = new ReadableStream({
    async start(controller) {
      const emit = (o: unknown) => controller.enqueue(encoder.encode(JSON.stringify(o) + "\n"));
      try {
        const messages: Anthropic.MessageParam[] = [
          {
            role: "user",
            content: `PATHWAY MAP (your backbone):\n${spineContext()}\n\nSTUDENT:\n- Stage: ${stage || "(not given)"}\n- Stream: ${stream || "(n/a)"}\n- In their words: ${about}\n\nResearch what's needed, then write the personalised plan.`,
          },
        ];

        emit({ type: "status", text: "Reading your situation…" });

        for (let turn = 0; turn < MAX_TURNS; turn++) {
          const response = await client.messages.create({ model: MODEL, max_tokens: 2200, system, tools, messages });
          if (response.stop_reason === "tool_use") {
            messages.push({ role: "assistant", content: response.content });
            const results: Anthropic.ToolResultBlockParam[] = [];
            for (const block of response.content) {
              if (block.type === "tool_use") {
                const query = (block.input as { query: string }).query;
                emit({ type: "search", query });
                const r = await tavilySearch(query);
                emit({ type: "sources", count: 3 });
                results.push({ type: "tool_result", tool_use_id: block.id, content: r });
              }
            }
            messages.push({ role: "user", content: results });
          } else {
            const text = response.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
            emit({ type: "status", text: "Writing your plan…" });
            emit({ type: "plan", markdown: text });
            controller.close();
            return;
          }
        }

        emit({ type: "status", text: "Finishing your plan…" });
        const final = await client.messages.create({
          model: MODEL, max_tokens: 2200, system,
          messages: [...messages, { role: "user", content: "Stop searching and write the plan now, in Markdown." }],
        });
        const text = final.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
        emit({ type: "plan", markdown: text });
        controller.close();
      } catch (e: unknown) {
        emit({ type: "error", message: e instanceof Error ? e.message : "Something went wrong." });
        controller.close();
      }
    },
  });

  return new Response(stream_, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache" } });
}
