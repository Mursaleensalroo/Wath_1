# Wath — find your path

Career guidance for Indian students. "Wath" means *path* in Kashmiri.

Pick where you are (after 10th / 12th / graduation) → see your real options from a **curated, hand-checked map** (the stable taxonomy + official exam links, so it can't hallucinate) → describe yourself and an **agent** (Claude + Tavily) researches this year's specifics and writes a personalised, cited plan.

## Trust by design
- The pathway map is hand-curated, not AI-generated.
- The agent cites every current fact and sends binding facts (dates, eligibility, fees) to the official portal.
- It's told never to invent an exam, scholarship, or deadline.

## Run locally
1. `npm install`
2. `cp .env.local.example .env.local` and add `ANTHROPIC_API_KEY` and `TAVILY_API_KEY`.
3. `npm run dev` → http://localhost:3000

## Deploy to Vercel
Push to GitHub → import at vercel.com → add both env vars under Settings → Environment Variables → Deploy.

## Where to grow it
- `lib/paths.ts` is the spine — add streams, pathways, exams, scholarships here.
- Add lightweight feedback capture ("was this helpful?") to learn from the community.

## Feedback (collect signal from day one)
Every plan shows a one-tap "Was this helpful?" plus an optional comment. Responses post to **Formspree** — no database needed.
1. Create a free form at formspree.io, copy its ID (the part after `formspree.io/f/`).
2. Set `NEXT_PUBLIC_FORMSPREE_ID` in `.env.local` and in Vercel.
3. Responses (helpful yes/no, comment, stage, stream, a short snippet of what the student wrote) land in your Formspree dashboard.

The rating is captured the instant a student taps 👍/👎, so even one tap is signal. Upgrade to Supabase later if you want queryable analytics.
