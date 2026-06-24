"use client";
// app/page.tsx
import { useRef, useState } from "react";
import { marked } from "marked";
import { STAGES, SCHOLARSHIPS, type Stage, type Stream, type Pathway } from "@/lib/paths";

type TraceLine = { kind: "status"; text: string } | { kind: "search"; query: string } | { kind: "sources"; count: number };

export default function Home() {
  const [stageId, setStageId] = useState("");
  const [streamId, setStreamId] = useState("");
  const [about, setAbout] = useState("");
  const [running, setRunning] = useState(false);
  const [trace, setTrace] = useState<TraceLine[]>([]);
  const [planHtml, setPlanHtml] = useState("");
  const [error, setError] = useState("");
  const [fbRating, setFbRating] = useState<"up" | "down" | "">("");
  const [fbComment, setFbComment] = useState("");
  const [fbThanks, setFbThanks] = useState(false);
  const searchCount = useRef(0);

  const stage: Stage | undefined = STAGES.find((s) => s.id === stageId);
  const stream: Stream | undefined = stage?.streams?.find((s) => s.id === streamId);
  const pathways: Pathway[] = stream?.pathways ?? stage?.pathways ?? [];
  const showPaths = stage && (!stage.streams || stream);

  function pickStage(id: string) {
    setStageId(id);
    setStreamId("");
    setPlanHtml("");
    setTrace([]);
  }

  function sendFeedback(rating: "up" | "down", comment: string) {
    const id = process.env.NEXT_PUBLIC_FORMSPREE_ID;
    if (!id) return; // not configured yet — UI still works, nothing sent
    fetch(`https://formspree.io/f/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        helpful: rating === "up" ? "yes" : "no",
        comment,
        stage: stage?.label ?? "",
        stream: stream?.label ?? "",
        about: about.slice(0, 140),
        at: new Date().toISOString(),
      }),
    }).catch(() => {});
  }

  function rate(r: "up" | "down") {
    setFbRating(r);
    sendFeedback(r, ""); // capture the tap immediately
  }

  function sendComment() {
    if (fbRating) sendFeedback(fbRating, fbComment);
    setFbThanks(true);
  }

  async function run() {
    setRunning(true);
    setTrace([]);
    setPlanHtml("");
    setError("");
    setFbRating("");
    setFbComment("");
    setFbThanks(false);
    searchCount.current = 0;
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: stage?.label, stream: stream?.label, about }),
      });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Couldn't start. Try again.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const e = JSON.parse(line);
          if (e.type === "status") setTrace((t) => [...t, { kind: "status", text: e.text }]);
          else if (e.type === "search") { searchCount.current += 1; setTrace((t) => [...t, { kind: "search", query: e.query }]); }
          else if (e.type === "sources") setTrace((t) => [...t, { kind: "sources", count: e.count }]);
          else if (e.type === "plan") setPlanHtml(await marked.parse(e.markdown));
          else if (e.type === "error") setError(e.message);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <section className="hero">
        <h1>
          Find your <span className="hl">next real step.</span>
        </h1>
        <p>
          India's education maze, made personal. Tell Wath where you are — it maps your real options,
          then researches this year's exams and scholarships, with every link going to the official source.
        </p>
      </section>

      {/* Step 1 — stage */}
      <div className="step"><span className="num">1</span><span className="t">Where are you now?</span></div>
      <div className="cards">
        {STAGES.map((s) => (
          <button key={s.id} className={"card" + (stageId === s.id ? " on" : "")} onClick={() => pickStage(s.id)}>
            <div className="ct">{s.label}</div>
            <div className="cs">{s.sublabel}</div>
          </button>
        ))}
      </div>

      {/* Step 1b — stream (only for after12) */}
      {stage?.streams && (
        <>
          <div className="step"><span className="num">2</span><span className="t">Which stream?</span></div>
          <div className="chips">
            {stage.streams.map((s) => (
              <button key={s.id} className={"chip" + (streamId === s.id ? " on" : "")} onClick={() => { setStreamId(s.id); setPlanHtml(""); }}>
                {s.label}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Step 2/3 — curated pathways */}
      {showPaths && (
        <>
          <div className="step"><span className="num">{stage?.streams ? 3 : 2}</span><span className="t">Your real options</span></div>
          <div className="paths">
            {pathways.map((p) => (
              <div className="path" key={p.id}>
                <h3>{p.title}</h3>
                <div className="pb">{p.blurb}</div>
                {p.exams.length > 0 ? (
                  <>
                    <div className="exam-label">Entrance exams — official sites</div>
                    <div>
                      {p.exams.map((e) => (
                        <a className="exam" key={e.name} href={e.url} target="_blank" rel="noreferrer">
                          {e.name} <span className="v">✓ official</span>
                        </a>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="exam-none">No single entrance exam — choose a board/stream above or ask for a plan below.</div>
                )}
              </div>
            ))}
          </div>

          {/* Step — personalised plan */}
          <div className="step"><span className="num">{stage?.streams ? 4 : 3}</span><span className="t">Get a plan made for you</span></div>
          <div className="panel">
            <h3>Tell Wath about yourself</h3>
            <p className="sub">Your interests, marks if you know them, what you're worried about, any constraints (location, fees). The more real, the better the plan.</p>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="e.g. I'm in 12th PCB, scored ~85%, love biology but not sure about the NEET grind. Family wants a stable career. From Srinagar, fees matter."
            />
            <div className="run">
              <button className="btn" onClick={run} disabled={running || about.trim().length < 5}>
                {running ? "Researching…" : "Build my plan"}
              </button>
              <span className="hint">~20–40s while it checks official sources.</span>
            </div>
          </div>
        </>
      )}

      {(running || trace.length > 0) && (
        <div className="trace">
          <div className={"trace-head" + (running ? " live" : "")}>
            <span className="pulse" />
            <span className="label">{running ? "Researching your options" : "Research done"}</span>
            <span className="count">{searchCount.current} searches</span>
          </div>
          <div className="trace-body">
            {trace.map((l, i) =>
              l.kind === "search" ? (
                <div className="line" key={i}><span className="glyph">→</span><span className="txt">checking <span className="sub">“{l.query}”</span></span></div>
              ) : l.kind === "sources" ? (
                <div className="line status" key={i}><span className="glyph">✓</span><span className="txt">read {l.count} sources</span></div>
              ) : (
                <div className="line status" key={i}><span className="glyph">·</span><span className="txt">{l.text}</span></div>
              )
            )}
          </div>
        </div>
      )}

      {error && <div className="err">{error}</div>}

      {planHtml && (
        <div className="plan">
          <div className="kicker">Your plan</div>
          <div dangerouslySetInnerHTML={{ __html: planHtml }} />
          <div className="trust">
            <b>Always double-check</b> dates, eligibility and fees on the official exam sites linked above — they change every year, and this is guidance, not a guarantee.
          </div>

          <div className="feedback">
            {fbThanks ? (
              <div className="fb-thanks">Thank you — this is exactly what helps us make Wath better. 🙏</div>
            ) : (
              <>
                <div className="fb-row">
                  <span className="fb-q">Was this helpful?</span>
                  <button className={"fb-btn" + (fbRating === "up" ? " on up" : "")} onClick={() => rate("up")}>👍 Yes</button>
                  <button className={"fb-btn" + (fbRating === "down" ? " on down" : "")} onClick={() => rate("down")}>👎 Not really</button>
                </div>
                {fbRating && (
                  <div className="fb-more">
                    <input
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value)}
                      placeholder={fbRating === "up" ? "What was most useful? (optional)" : "What would've made it better? (optional)"}
                    />
                    <button className="btn ghost" onClick={sendComment}>Send</button>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="run">
            <button className="btn ghost" onClick={() => setPlanHtml("")}>Start over</button>
          </div>
        </div>
      )}
    </>
  );
}
