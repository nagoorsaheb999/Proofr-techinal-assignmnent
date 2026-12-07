# Proofr Outreach — Indian Startup Founder Matching & Safe Cold Emailing

A production-clean, Mapped-inspired cold-emailing and founder outreach web application tailored for Indian startups (Seed to Series B across Applied AI, DevTools, B2B SaaS, Fintech, and Consumer AI), built for the **Proofr Founding Full-Stack Tech. Intern** assignment.

## Key Highlights

- **Zero API Keys Required**: Runs 100% client-side with zero paid APIs, LLM keys, environment variables, or external database setup.
- **Client-Side Resume Extraction**: Parses `.pdf` (via `pdfjs-dist` with a locally bundled worker), `.txt`, `.md`, and pasted text in the browser to extract education, experience/internships, skills, dynamically inferred sectors, preferred city, and paired project highlights.
- **Curated Indian Startup Database**: Includes **26 verified Indian startups (49 individual founders)** across Bengaluru, Chennai, and Delhi with funding/YC signals, source URLs, and verification dates—plus an optional 5-company dummy dataset for demo testing.
- **Deterministic Weighted Matcher**: Ranks founders transparently using:
  - Domain & sector overlap (`35` pts)
  - Tech stack match (`30` pts)
  - Background & education signals (`20` pts)
  - Stage, city & recent momentum fit (`15` pts)
- **Grounded Email Generation**: Composes personalized drafts strictly grounded in real shared facts and your top matching project, with `Direct`, `Warm`, and `Brief` tones plus a custom product-note hook.
- **Safe Self-Test Mode Only**: Real outbound emailing to founders is disabled. **Test Send to My Inbox** routes strictly to your own test email via Gmail compose (with `mailto:` fallback) and automatically logs to **Track Outreach** when you return to the app tab.
- **Responsive Mapped-Style UI**: Light-first `#f5f6fa` canvas, crisp white cards, `#2563eb` royal-blue accents, slim desktop left icon rail, mobile bottom navigation bar, and dark mode toggle.

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                    # App state, theme persistence & screen routing
├── components/
│   ├── SidebarRail.tsx             # Slim desktop icon rail + mobile bottom nav + theme toggle
│   ├── OnboardingScreen.tsx        # Screen 1: Resume upload, demo mode & editable background
│   ├── RankingLoader.tsx           # Screen 2: "Finding people for you / Ranking profiles"
│   ├── PeopleDiscoveryScreen.tsx   # Screen 3: Ranked table/dossier view + multi-select bar
│   ├── FounderProfileDrawer.tsx    # Profile drawer, career timeline, MX check & email patterns
│   ├── MessagesComposerScreen.tsx  # Screen 4: Split-view composer + Safe Test Mode send
│   └── OutreachTrackerScreen.tsx   # Screen 5: Outreach status tracker, IST window & CSV export
├── data/
│   └── startups.ts                 # 26 verified Indian startups (49 founders) + 5 demo startups
├── lib/
│   ├── resumeParser.ts             # Client-side PDF/text extraction & section-aware parser
│   ├── matcher.ts                  # Deterministic weighted ranking engine
│   └── emailGenerator.ts           # Grounded email draft & pattern-inference utilities
└── types/
    └── index.ts                    # Shared TypeScript interfaces
```

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build & Vercel Deployment

This app requires **zero environment variables** and builds cleanly for Vercel's free tier:

```bash
npm run build
```
