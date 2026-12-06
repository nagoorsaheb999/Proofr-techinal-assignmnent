# Proofr Outreach — Indian Startup Founder Matching & Safe Cold Emailing

A production-clean, Mapped-inspired cold-emailing and founder outreach web application tailored for Indian startups (Seed to Series B across Applied AI, DevTools, B2B SaaS, Fintech, and Consumer AI), built for the **Proofr Founding Full-Stack Tech. Intern** assignment.

## Key Highlights

- **Zero API Keys Required**: Runs 100% client-side with zero paid APIs, LLM keys, or external database setup.
- **Client-Side Resume Extraction**: Parses `.pdf` (via `pdfjs-dist` with local worker), `.txt`, and `.md` resumes directly in the browser to extract education, past companies, skills, interests, and flagship projects.
- **Deterministic Weighted Matcher**: Ranks 32 curated Indian startup founders using weighted signals:
  - Domain & sector overlap (`35` pts)
  - Tech stack match (`30` pts)
  - Background & education signals (`20` pts)
  - Startup stage fit (`15` pts)
- **Grounded Email Generation**: Composes editable cold emails strictly grounded in real shared facts between your profile and the founder's background (no hallucinated claims).
- **Safe Self-Test Mode Only**: Real outbound emailing to founders is disabled. All test-send actions route strictly to your own test email address via pre-filled `mailto:` and local outreach tracking.

## Project Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                    # App state, localStorage persistence & screen routing
├── components/
│   ├── SidebarRail.tsx             # Slim vertical icon rail + light/dark mode toggle
│   ├── OnboardingScreen.tsx        # Screen 1: Resume upload & editable background facts
│   ├── RankingLoader.tsx           # Screen 2: "Finding people for you / Ranking profiles"
│   ├── PeopleDiscoveryScreen.tsx   # Screen 3: Ranked table/dossier view + multi-select bar
│   ├── FounderProfileDrawer.tsx    # Profile drawer with timeline & exact match breakdown
│   ├── MessagesComposerScreen.tsx  # Screen 4: Split-view composer + Safe Test Mode send
│   └── OutreachTrackerScreen.tsx   # Screen 5: Outreach status tracker & weekly IST window
├── data/
│   └── startups.ts                 # 32 curated Indian startups (Bengaluru, Mumbai, Chennai, etc.)
├── lib/
│   ├── resumeParser.ts             # Client-side PDF/text extraction & keyword parser
│   ├── matcher.ts                  # Deterministic weighted ranking engine
│   └── emailGenerator.ts           # Grounded email draft generator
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

