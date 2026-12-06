import { PublishedInbox, Sector, Stage, StartupFounder } from "@/types";

interface RawStartup {
  id: string;
  name: string;
  domain: string;
  city: string;
  tags: string[];
  summary: string;
  founders: {
    name: string;
    role: string;
    education: string[];
    past: string[];
  }[];
  signal: string;
  source: string;
  checked: string;
  inboxes?: PublishedInbox[];
  dummy?: boolean;
}

function inferSector(tags: string[]): Sector {
  if (tags.includes("fintech") || tags.includes("payments")) return "Fintech";
  if (tags.includes("devtools") || tags.includes("infrastructure") || tags.includes("opensource"))
    return "DevTools";
  if (tags.includes("consumer") || tags.includes("edtech") || tags.includes("video"))
    return "Consumer AI";
  if (tags.includes("saas") || tags.includes("hiring") || tags.includes("sales"))
    return "B2B SaaS";
  return "Applied AI";
}

function inferStage(signal: string): Stage {
  if (/Series B|Series C/i.test(signal)) return "Series B";
  if (/Series A/i.test(signal)) return "Series A";
  if (/pre-Series A/i.test(signal)) return "Pre-Series A";
  return "Seed";
}

function inferTechStack(tags: string[]): string[] {
  const stack = new Set<string>(["TypeScript", "React"]);
  if (tags.includes("ai") || tags.includes("research")) {
    stack.add("Python");
    stack.add("PyTorch");
  }
  if (tags.includes("saas") || tags.includes("consumer")) {
    stack.add("Next.js");
    stack.add("PostgreSQL");
  }
  if (tags.includes("devtools") || tags.includes("infrastructure")) {
    stack.add("Go");
    stack.add("Docker");
    stack.add("Kubernetes");
  }
  if (tags.includes("fintech") || tags.includes("payments")) {
    stack.add("Node.js");
    stack.add("PostgreSQL");
  }
  if (tags.includes("voice") || tags.includes("video")) {
    stack.add("WebRTC");
    stack.add("Python");
  }
  return Array.from(stack);
}

function expandStartups(rawList: RawStartup[]): StartupFounder[] {
  return rawList.flatMap((s) => {
    const sector = inferSector(s.tags);
    const stage = inferStage(s.signal);
    const techStack = inferTechStack(s.tags);
    const domain = s.domain || "";
    const first = (name: string) => name.toLowerCase().split(/\s+/)[0] || "founder";

    return s.founders.map((f, idx) => ({
      id: `${s.id}--${idx}`,
      founderName: f.name,
      role: f.role,
      company: s.name,
      tagline: s.summary,
      sector,
      stage,
      city: s.city || "Bengaluru",
      techStack,
      domainTags: s.tags.map((t) => t.toUpperCase()),
      education: f.education,
      pastCompanies: f.past,
      experienceTimeline: [
        {
          role: f.role,
          company: s.name,
          period: s.signal ? `Active (${s.signal})` : "Current",
          highlight: s.summary,
        },
        ...f.past.map((p) => ({
          role: "Prior Experience",
          company: p,
          period: "Previously",
          highlight: `Worked at ${p} prior to ${s.name}.`,
        })),
      ],
      bio: `${f.role} at ${s.name} — ${s.summary}.${s.signal ? ` Recent signal: ${s.signal}.` : ""}`,
      emailPattern: domain
        ? `${first(f.name)}@${domain} (inferred: first@domain)`
        : "Domain not yet verified — enter domain to generate patterns",
      website: domain || `${s.id}.in`,
      hiringFocus: "Founding engineers, full-stack builders & applied AI interns",
      domain,
      signal: s.signal,
      source: s.source,
      checked: s.checked,
      inboxes: s.inboxes,
      dummy: s.dummy,
    }));
  });
}

const RAW_VERIFIED_STARTUPS: RawStartup[] = [
  {
    id: "peoplebox-ai",
    name: "Peoplebox.ai",
    domain: "peoplebox.ai",
    city: "Bengaluru",
    tags: ["hiring", "ai", "saas"],
    summary: "AI talent platform with an AI recruiter that screens and interviews candidates",
    founders: [
      { name: "Abhinav Chugh", role: "Co-founder & CEO", education: ["IIT Delhi", "UCD Smurfit Business School"], past: ["VideoCrisp", "Waybiz"] },
      { name: "Alagu M", role: "Co-founder", education: ["NIT Trichy"], past: ["Practo", "Askmile", "Markupwand"] },
    ],
    signal: "YC S22",
    source: "https://www.ycombinator.com/companies/peoplebox",
    checked: "2026-12-05",
    inboxes: [{ email: "support@peoplebox.ai", label: "Support inbox", source: "https://www.peoplebox.ai/?p=95753" }],
  },
  {
    id: "profound",
    name: "Profound",
    domain: "",
    city: "Bengaluru",
    tags: ["hiring", "careers", "consumer", "ai"],
    summary: "AI representative that helps professionals find career opportunities",
    founders: [
      { name: "Anuj Rathi", role: "Co-founder & CEO", education: [], past: ["Swiggy", "Flipkart", "Walmart Labs"] },
      { name: "Prashant Parashar", role: "Co-founder & CTO", education: [], past: ["Zomato", "Flipkart", "Ola"] },
    ],
    signal: "Raised $1.5M seed, Aug 2026",
    source: "https://www.indianstartuptimes.com/investment/former-swiggy-and-zomato-leaders-launch-profound-raise-1-5-million-to-give-every-professional-their-own-ai-rep/",
    checked: "2026-12-05",
  },
  {
    id: "superkalam",
    name: "SuperKalam",
    domain: "superkalam.com",
    city: "Bengaluru",
    tags: ["consumer", "ai", "edtech"],
    summary: "AI mentor for competitive exam preparation",
    founders: [
      { name: "Vimal Singh Rathore", role: "Founder & CEO", education: [], past: ["Unacademy", "Coursavy"] },
      { name: "Aseem Gupta", role: "Founder & CTO", education: [], past: ["Razorpay"] },
    ],
    signal: "YC W23",
    source: "https://www.ycombinator.com/companies/superkalam",
    checked: "2026-12-05",
  },
  {
    id: "lytmus-ai",
    name: "Lytmus AI",
    domain: "",
    city: "Bengaluru",
    tags: ["consumer", "ai", "edtech"],
    summary: "AI mentors for NEET and competitive exam aspirants",
    founders: [
      { name: "Ajit Kumar", role: "Co-founder & CEO", education: ["IIT Bombay"], past: [] },
      { name: "Praveen", role: "Co-founder & CTO", education: ["IIT Bombay"], past: ["Simpl"] },
    ],
    signal: "Raised Rs 5 crore pre-seed, Jun 2026",
    source: "https://indianstartupnews.com/funding/iit-bombay-alumnis-startup-raises-rs-5-crore-to-build-ai-mentors-for-neet-aspirants-12117598",
    checked: "2026-12-05",
  },
  {
    id: "cardboard",
    name: "Cardboard",
    domain: "cardboard.ai",
    city: "Bengaluru",
    tags: ["ai", "video", "consumer", "devtools"],
    summary: "Agentic AI video editor in the browser",
    founders: [
      { name: "Saksham Aggarwal", role: "Co-founder & CEO", education: ["BITS Pilani"], past: ["Iterate AI", "Flint"] },
      { name: "Ishan Sharma", role: "Co-founder & CTO", education: [], past: ["HackerRank"] },
    ],
    signal: "YC W26",
    source: "https://www.ycombinator.com/companies/location/india",
    checked: "2026-12-05",
  },
  {
    id: "clueso",
    name: "Clueso",
    domain: "clueso.io",
    city: "Bengaluru",
    tags: ["ai", "video", "saas"],
    summary: "AI that turns screen recordings into product videos and documentation",
    founders: [
      { name: "Akash Anand", role: "Co-founder & CEO", education: [], past: [] },
      { name: "Neel Balar", role: "Co-founder", education: ["IIT Madras"], past: [] },
      { name: "Prajwal Prakash", role: "Co-founder & CTO", education: ["IIT Madras"], past: ["Adobe", "Desklamp"] },
    ],
    signal: "YC W23; news of a $10M raise, Oct 2026",
    source: "https://www.ycombinator.com/companies/clueso",
    checked: "2026-12-05",
    inboxes: [{ email: "privacy@clueso.io", label: "Privacy inbox, not for outreach", source: "https://www.clueso.io/contact" }],
  },
  {
    id: "bolna-ai",
    name: "Bolna AI",
    domain: "bolna.ai",
    city: "Bengaluru",
    tags: ["ai", "voice", "infrastructure", "hiring"],
    summary: "Voice AI orchestration platform for Indian enterprises",
    founders: [
      { name: "Maitreya Wagh", role: "Founder & CEO", education: [], past: [] },
      { name: "Prateek Sachan", role: "Founder & CTO", education: [], past: ["Zomato", "Tata 1mg", "BrowserStack", "Atlassian"] },
    ],
    signal: "YC F25; $6.3M led by General Catalyst, Jan 2026",
    source: "https://www.ycombinator.com/companies/bolna-ai",
    checked: "2026-12-05",
    inboxes: [{ email: "hello@bolna.ai", label: "General inbox", source: "https://www.bolna.ai/contact-us" }],
  },
  {
    id: "byteask",
    name: "ByteAsk",
    domain: "",
    city: "Bengaluru",
    tags: ["ai", "devtools"],
    summary: "AI coding agent for C and C++ engineers",
    founders: [
      { name: "Anirudha Kulkarni", role: "Co-founder & CEO", education: ["IIT Delhi"], past: ["Quantbox", "Optiver", "LawSutra AI"] },
      { name: "Pratyush Saini", role: "Co-founder & CTO", education: ["IIT Delhi"], past: ["ThirdAI", "Simbian", "LawSutra AI"] },
    ],
    signal: "Raised $1M pre-seed, Sep 2026; YC F26",
    source: "https://indianstartupnews.com/funding/byteask-raises-1-million-in-funding-to-build-ai-coding-agents-for-c-and-c-12570766",
    checked: "2026-12-05",
  },
  {
    id: "emergent",
    name: "Emergent",
    domain: "",
    city: "Bengaluru",
    tags: ["ai", "devtools", "consumer"],
    summary: "AI coding platform for building production applications",
    founders: [
      { name: "Mukund Jha", role: "Co-founder & CEO", education: [], past: [] },
      { name: "Madhav Jha", role: "Co-founder & CTO", education: [], past: [] },
    ],
    signal: "$130M Series C, Jul 2026",
    source: "https://techcrunch.com/2026/07/15/indian-ai-coding-startup-emergent-becomes-a-unicorn-just-over-a-year-after-launch/",
    checked: "2026-12-05",
  },
  {
    id: "drdroid",
    name: "DrDroid",
    domain: "drdroid.io",
    city: "Bengaluru",
    tags: ["ai", "devtools", "saas"],
    summary: "AI agents for platform and infrastructure teams handling on-call",
    founders: [
      { name: "Siddarth Jain", role: "Founder", education: [], past: [] },
      { name: "Dipesh Mittal", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W23",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
    inboxes: [{ email: "founders@drdroid.io", label: "Founders inbox", source: "https://www.ycombinator.com/companies/drdroid" }],
  },
  {
    id: "ressl-ai",
    name: "Ressl AI",
    domain: "ressl.ai",
    city: "Bengaluru",
    tags: ["ai", "devtools", "infrastructure"],
    summary: "Platform to train, evaluate and deploy autonomous agents",
    founders: [
      { name: "Arushi Gandhi", role: "Founder", education: [], past: [] },
      { name: "Abhishek Eswaran", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W26",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "truffle-ai",
    name: "Truffle AI",
    domain: "trytruffle.ai",
    city: "Bengaluru",
    tags: ["ai", "devtools", "infrastructure"],
    summary: "Infrastructure for AI agents",
    founders: [
      { name: "Shaunak Srivastava", role: "Founder", education: [], past: [] },
      { name: "Rahul Karajgikar", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W25",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "rowboat-labs",
    name: "Rowboat Labs",
    domain: "rowboatlabs.com",
    city: "Bengaluru",
    tags: ["ai", "productivity", "opensource"],
    summary: "Open-source AI coworker with memory",
    founders: [
      { name: "Arjun Maheswaran", role: "Founder", education: [], past: [] },
      { name: "Akhilesh Sudhakar", role: "Founder", education: [], past: [] },
    ],
    signal: "YC S24",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "angoor-ai",
    name: "Angoor AI",
    domain: "",
    city: "Bengaluru",
    tags: ["ai", "saas", "marketing"],
    summary: "AI-native customer interaction platform",
    founders: [
      { name: "Arpit Agrawal", role: "Co-founder & CEO", education: ["IIT Bombay"], past: [] },
      { name: "Anuj Agrawal", role: "Co-founder & CTO", education: ["IIT Bombay"], past: [] },
    ],
    signal: "Raised Rs 2 crore pre-seed",
    source: "https://indianstartupnews.com/funding/iit-bombay-alumni-startup-angoor-ai-raises-rs-2-crore-to-expand-product-and-engineering-team-11701186",
    checked: "2026-12-05",
  },
  {
    id: "sarvam-ai",
    name: "Sarvam AI",
    domain: "sarvam.ai",
    city: "Bengaluru",
    tags: ["ai", "research", "infrastructure", "voice"],
    summary: "Large language models focused on Indian languages",
    founders: [
      { name: "Pratyush Kumar", role: "Co-founder", education: ["IIT Bombay"], past: ["AI4Bharat", "Microsoft Research"] },
      { name: "Vivek Raghavan", role: "Co-founder", education: [], past: ["AI4Bharat"] },
    ],
    signal: "Series B, Jun 2026",
    source: "https://en.wikipedia.org/wiki/Sarvam_AI",
    checked: "2026-12-05",
    inboxes: [{ email: "support@sarvam.ai", label: "Support inbox", source: "https://docs.sarvam.ai/api/help" }],
  },
  {
    id: "soket-ai",
    name: "Soket AI",
    domain: "",
    city: "Bengaluru",
    tags: ["ai", "research", "infrastructure"],
    summary: "Frontier AI research lab building an open AI stack",
    founders: [
      { name: "Abhishek Upperwal", role: "Founder & CEO", education: [], past: [] },
      { name: "Mayank Singh", role: "Co-founder", education: [], past: [] },
    ],
    signal: "$27M seed, Dec 2026",
    source: "https://techcrunch.com/2026/12/01/india-leads-sokets-27m-round-after-vcs-doubted-its-ai-model-ambitions/",
    checked: "2026-12-05",
  },
  {
    id: "murf-ai",
    name: "Murf AI",
    domain: "murf.ai",
    city: "Bengaluru",
    tags: ["ai", "voice", "consumer", "saas"],
    summary: "AI voiceover generation",
    founders: [
      { name: "Sneha Roy", role: "Co-founder", education: ["IIT Kharagpur"], past: [] },
      { name: "Ankur Edkie", role: "Co-founder", education: ["IIT Kharagpur"], past: [] },
    ],
    signal: "Series A",
    source: "https://inc42.com/startups/indian-ai-startup-tracker/",
    checked: "2026-12-05",
  },
  {
    id: "neuralgarage",
    name: "NeuralGarage",
    domain: "visualdub.ai",
    city: "Bengaluru",
    tags: ["ai", "video"],
    summary: "AI dubbing and lip-sync (VisualDub)",
    founders: [
      { name: "Mandar Natekar", role: "Co-founder", education: ["IIT Kanpur"], past: [] },
      { name: "Subhabrata Debnath", role: "Co-founder", education: ["IIT Kanpur"], past: [] },
    ],
    signal: "$3M Series A, 2026",
    source: "https://inc42.com/startups/indian-ai-startup-tracker/",
    checked: "2026-12-05",
  },
  {
    id: "dreamteam",
    name: "Dreamteam",
    domain: "dreamteam.ai",
    city: "Chennai",
    tags: ["ai", "sales", "saas"],
    summary: "AI-native CRM with AI teammates",
    founders: [
      { name: "Anand Venkatraman", role: "Co-founder", education: [], past: ["Freshworks"] },
      { name: "Senthil Kanthaswamy", role: "Co-founder", education: [], past: ["Freshworks"] },
    ],
    signal: "$53M seed and Series A, Nov 2026",
    source: "https://launchbase.in/articles/indian-startup-funding-weekly-16-22-november-2026",
    checked: "2026-12-05",
  },
  {
    id: "humyn-labs",
    name: "Humyn Labs",
    domain: "humynlabs.ai",
    city: "Bengaluru",
    tags: ["ai", "data", "robotics"],
    summary: "Data and deployment infrastructure for physical AI",
    founders: [
      { name: "Manish Agarwal", role: "Founder", education: [], past: [] },
      { name: "Ishank Gupta", role: "Founder", education: [], past: [] },
    ],
    signal: "$47M Series A, Nov 2026",
    source: "https://launchbase.in/articles/indian-startup-funding-weekly-16-22-november-2026",
    checked: "2026-12-05",
  },
  {
    id: "matters-ai",
    name: "Matters.AI",
    domain: "",
    city: "Bengaluru",
    tags: ["ai", "security", "saas"],
    summary: "Data security software tracking sensitive data across people and AI agents",
    founders: [
      { name: "Keshava Murthy", role: "Founder", education: [], past: [] },
      { name: "Harsh Sahu", role: "Founder", education: [], past: [] },
    ],
    signal: "$12M pre-Series A, Nov 2026",
    source: "https://launchbase.in/articles/indian-startup-funding-weekly-23-29-november-2026",
    checked: "2026-12-05",
  },
  {
    id: "infinity",
    name: "Infinity",
    domain: "infinityapp.in",
    city: "Bengaluru",
    tags: ["fintech", "payments"],
    summary: "Business banking for cross-border SMBs and startups",
    founders: [
      { name: "Sourav Choraria", role: "Founder", education: [], past: [] },
      { name: "Sidharth Choraria", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W24",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "xpay",
    name: "xPay",
    domain: "xpaycheckout.com",
    city: "Bengaluru",
    tags: ["fintech", "payments", "saas"],
    summary: "International billing, sales tax and payments for SaaS",
    founders: [
      { name: "Aniket Gupta", role: "Founder", education: [], past: [] },
      { name: "Rakshit Bansal", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W24",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "yenmo",
    name: "Yenmo",
    domain: "yenmo.in",
    city: "Bengaluru",
    tags: ["fintech", "consumer"],
    summary: "Loans against investments for Indian investors",
    founders: [
      { name: "Ashutosh Purohit", role: "Founder", education: [], past: [] },
      { name: "Aryan Agarwal", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W24",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "salt",
    name: "SALT",
    domain: "salt.pe",
    city: "Bengaluru",
    tags: ["fintech", "payments"],
    summary: "B2B cross-border payments and compliance",
    founders: [
      { name: "Ankit Parasher", role: "Founder", education: [], past: [] },
      { name: "Udita Pal", role: "Founder", education: [], past: [] },
    ],
    signal: "YC W22",
    source: "https://www.vcbacked.co/yc/location/bengaluru",
    checked: "2026-12-05",
  },
  {
    id: "algotest",
    name: "AlgoTest",
    domain: "algotest.in",
    city: "Delhi",
    tags: ["fintech", "consumer", "data"],
    summary: "Algorithmic options trading platform for retail traders",
    founders: [{ name: "Raghav Malik", role: "Founder", education: ["Columbia University"], past: [] }],
    signal: "YC S22",
    source: "https://www.ycombinator.com/companies/location/india",
    checked: "2026-12-05",
  },
];

const RAW_DUMMY_STARTUPS: RawStartup[] = [
  {
    id: "dummy-alphaloop",
    name: "AlphaLoop (dummy)",
    domain: "alphaloop.example",
    city: "Bengaluru",
    tags: ["ai", "video", "saas"],
    summary: "AI that turns product walkthroughs into short videos",
    founders: [
      { name: "Founder Alpha", role: "Co-founder & CTO", education: ["IIT Madras"], past: [] },
      { name: "Founder Bravo", role: "Co-founder & CEO", education: [], past: [] },
    ],
    signal: "Dummy seed round, 2026",
    source: "",
    checked: "",
    dummy: true,
    inboxes: [{ email: "founders@alphaloop.example", label: "Dummy founders inbox", source: "" }],
  },
  {
    id: "dummy-betastack",
    name: "BetaStack (dummy)",
    domain: "betastack.example",
    city: "Bengaluru",
    tags: ["ai", "devtools", "infrastructure"],
    summary: "Monitoring tools for AI agents",
    founders: [{ name: "Founder Charlie", role: "Co-founder & CTO", education: ["BITS Pilani"], past: [] }],
    signal: "Dummy pre-seed, 2026",
    source: "",
    checked: "",
    dummy: true,
  },
  {
    id: "dummy-gammahire",
    name: "GammaHire (dummy)",
    domain: "gammahire.example",
    city: "Pune",
    tags: ["ai", "hiring", "careers"],
    summary: "Screening assistant for campus hiring",
    founders: [{ name: "Founder Delta", role: "Founder & CEO", education: ["IIT Madras"], past: [] }],
    signal: "",
    source: "",
    checked: "",
    dummy: true,
  },
  {
    id: "dummy-deltapay",
    name: "DeltaPay (dummy)",
    domain: "deltapay.example",
    city: "Gurugram",
    tags: ["fintech", "payments"],
    summary: "Cross-border payments for small exporters",
    founders: [{ name: "Founder Echo", role: "Co-founder & CEO", education: [], past: ["Example Corp"] }],
    signal: "",
    source: "",
    checked: "",
    dummy: true,
  },
  {
    id: "dummy-epsilonlearn",
    name: "EpsilonLearn (dummy)",
    domain: "epsilonlearn.example",
    city: "Chennai",
    tags: ["edtech", "ai", "consumer"],
    summary: "Practice tutor for entrance exams",
    founders: [{ name: "Founder Foxtrot", role: "Co-founder & CTO", education: [], past: [] }],
    signal: "Dummy seed round, 2026",
    source: "",
    checked: "",
    dummy: true,
  },
];

export const INDIAN_STARTUPS: StartupFounder[] = expandStartups(RAW_VERIFIED_STARTUPS);
export const DUMMY_STARTUPS: StartupFounder[] = expandStartups(RAW_DUMMY_STARTUPS);
