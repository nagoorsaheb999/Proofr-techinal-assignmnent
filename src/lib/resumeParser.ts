import { UserProfile } from "@/types";

const KNOWN_SKILLS = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "PyTorch",
  "TensorFlow",
  "FastAPI",
  "Django",
  "Go",
  "Rust",
  "Java",
  "C++",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Kafka",
  "GraphQL",
  "Docker",
  "Kubernetes",
  "AWS",
  "Flutter",
  "Android",
  "Swift",
  "Figma",
  "UI/UX",
  "Tailwind CSS",
  "Machine Learning",
  "Deep Learning",
  "LLM",
  "NLP",
  "Computer Vision",
];

const KNOWN_EDUCATION = [
  "IIT Bombay",
  "IIT Delhi",
  "IIT Madras",
  "IIT Kanpur",
  "IIT Kharagpur",
  "IIT Roorkee",
  "IIT Guwahati",
  "IIT Hyderabad",
  "IIT Indore",
  "IIT BHU",
  "IIT Jodhpur",
  "IIIT Hyderabad",
  "IIIT Bangalore",
  "IIIT Delhi",
  "NIT Trichy",
  "NIT Surathkal",
  "NIT Warangal",
  "NIT Calicut",
  "NIT Rourkela",
  "BITS Pilani",
  "VIT Vellore",
  "SRM Institute",
  "Anna University",
  "Jadavpur University",
  "Delhi University",
  "Mumbai University",
  "Osmania University",
  "JNTU",
  "IIM Bangalore",
  "IIM Ahmedabad",
  "IIM Calcutta",
  "Columbia University",
];

const KNOWN_COMPANIES = [
  "Flipkart",
  "Razorpay",
  "Swiggy",
  "Zomato",
  "Freshworks",
  "Postman",
  "BrowserStack",
  "Microsoft",
  "Google",
  "Amazon",
  "Meta",
  "Uber",
  "Ola",
  "Paytm",
  "Tata 1mg",
  "1mg",
  "Curefit",
  "Myntra",
  "Khatabook",
  "Atlassian",
  "Adobe",
  "Unacademy",
  "Simpl",
  "HackerRank",
  "Practo",
];

const KNOWN_INTERESTS = [
  "Applied AI",
  "DevTools",
  "B2B SaaS",
  "Fintech",
  "Consumer AI",
  "Voice & Video",
  "EdTech",
  "Hiring & Careers",
  "Research & Data",
  "Robotics & Hardware",
];

const ALIASES: [RegExp, string][] = [
  [/indian institute of technology,?\s*\(?([a-z]+)\)?/gi, "IIT $1"],
  [/\bIIT[\s-]*B\b/g, "IIT Bombay"],
  [/\bIIT[\s-]*D\b/g, "IIT Delhi"],
  [/\bIIT[\s-]*M\b/g, "IIT Madras"],
  [/\bIIT[\s-]*K\b/g, "IIT Kanpur"],
  [/\bIIT[\s-]*KGP\b/gi, "IIT Kharagpur"],
  [/\bIIT[\s-]*R\b/g, "IIT Roorkee"],
  [
    /national institute of technology,?\s*(?:tiruchirappalli|trichy)|NIT[\s-]*Tiruchirappalli/gi,
    "NIT Trichy",
  ],
  [
    /birla institute of technology (?:and|&) science,?\s*(?:pilani)?|\bBITS\b(?!\s*Pilani)/g,
    "BITS Pilani",
  ],
];

export function normalizeResumeAliases(s: string): string {
  return ALIASES.reduce((t, [re, to]) => t.replace(re, to), String(s || ""));
}

function matchKeywords(text: string, dictionary: string[]): string[] {
  const found: string[] = [];
  for (const item of dictionary) {
    const escaped = item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(^|[^A-Za-z0-9])${escaped}(?![A-Za-z0-9+])`, "i");
    if (regex.test(text)) {
      found.push(item);
    }
  }
  return Array.from(new Set(found));
}

function extractEducation(lines: string[]): string[] {
  // Strictly isolate the EDUCATION section so hackathons/workshops elsewhere never leak into Education
  const eduIdx = lines.findIndex((l) =>
    /^(education|academic\s+background|qualifications?)\b/i.test(l)
  );
  const nextSectionRe =
    /^(experience|work\s+experience|internships?|projects?|skills?|technical\s+skills|certifications?|achievements?|publications?|extracurricular|leadership|summary|objective)\b/i;

  let eduLines: string[] = [];
  if (eduIdx >= 0) {
    for (let i = eduIdx + 1; i < Math.min(lines.length, eduIdx + 10); i++) {
      if (nextSectionRe.test(lines[i])) break;
      eduLines.push(lines[i]);
    }
  } else {
    // No explicit EDUCATION header: only inspect lines that contain degree/college indicators
    eduLines = lines.filter((l) =>
      /\b(B\.?Tech|B\.?E\.?|M\.?Tech|B\.?Sc|M\.?Sc|BCA|MCA|Bachelor|Master|University|Institute of Technology|College of Engineering)\b/i.test(
        l
      )
    );
  }

  const eduText = eduLines.join("\n");
  const matched = matchKeywords(eduText, KNOWN_EDUCATION);
  if (matched.length > 0) return matched;

  const institutionLine = eduLines.find(
    (l) =>
      /\b(university|institute|college|school|academy|iit|nit|iiit|bits|vit|srm|jntu)\b/i.test(
        l
      ) && l.length < 130
  );

  if (institutionLine) {
    const cleaned = institutionLine
      .replace(/[|•].*$/, "")
      .replace(
        /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)?\.?\s*(?:20\d{2}|19\d{2})\s*[-–—]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)?\.?\s*(?:20\d{2}|19\d{2})|present|expected|ongoing)\b/gi,
        ""
      )
      .replace(/\b(?:CGPA|GPA|Percentage)\b.*$/i, "")
      .replace(/[,;:\-\s]+$/, "")
      .trim();
    if (cleaned.length > 3) return [cleaned.slice(0, 80)];
  }

  const degreeLine = eduLines.find(
    (l) =>
      /\b(B\.?Tech|B\.?E\.?|M\.?Tech|B\.?Sc|M\.?Sc|BCA|MCA|Bachelor|Master)\b/i.test(
        l
      ) && l.length < 120
  );
  if (degreeLine) {
    return [degreeLine.replace(/[|•].*$/, "").trim().slice(0, 80)];
  }

  return [];
}

function extractHighlights(lines: string[], matchedSkills: string[]): string[] {
  const verb =
    /^(built|developed|designed|led|created|launched|implemented|improved|reduced|increased|shipped|automated|trained|founded|managed|analy[sz]ed|wrote|won|grew|scaled|deployed|optimi[sz]ed)\b/i;

  const bullets = lines
    .map((l) =>
      l
        .replace(/^[•●▪‣◦*\-–]\s*/, "")
        .replace(/[,;:\s]+(and|or)?\s*$/i, "")
        .trim()
    )
    .filter((l) => l.length > 24 && l.length < 220 && verb.test(l));

  const scoreBullet = (b: string) =>
    (/\d/.test(b) ? 2 : 0) +
    matchedSkills.filter((k) =>
      b.toLowerCase().includes(k.toLowerCase())
    ).length;

  return Array.from(new Set(bullets))
    .sort((a, b) => scoreBullet(b) - scoreBullet(a))
    .slice(0, 5);
}

export function parseResumeText(
  rawText: string,
  fileName?: string,
  existing?: Partial<UserProfile>
): UserProfile {
  const normalized = normalizeResumeAliases(rawText.trim());
  const lines = normalized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = normalized.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  const detectedEmail = emailMatch
    ? emailMatch[0].replace(/\.$/, "")
    : existing?.email || "";

  const detectedLinks = Array.from(
    new Set(
      normalized.match(
        /(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com\/in)\/[\w-]+\/?/gi
      ) || []
    )
  ).join(", ");

  const rawName =
    lines
      .slice(0, 5)
      .find(
        (l) =>
          /^[A-Za-z][A-Za-z .'-]{2,40}$/.test(l) &&
          l.split(/\s+/).length <= 4 &&
          !/resume|curriculum|vitae|profile/i.test(l)
      ) ||
    existing?.name ||
    "Your Name";

  const detectedName =
    rawName === rawName.toUpperCase()
      ? rawName
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : rawName;

  const skills = matchKeywords(normalized, KNOWN_SKILLS);
  const education = extractEducation(lines);
  const pastCompanies = matchKeywords(normalized, KNOWN_COMPANIES);
  const interests = matchKeywords(normalized, KNOWN_INTERESTS);
  const projects = extractHighlights(lines, skills);

  const nextTestEmail =
    existing?.testEmail && existing.testEmail !== "aarav.sharma@iitb.ac.in"
      ? existing.testEmail
      : "nagoorsaheb718@gmail.com";

  return {
    name: detectedName,
    email: detectedEmail || "",
    testEmail: nextTestEmail,
    headline:
      existing?.headline ||
      [education[0], skills.slice(0, 3).join(", ")].filter(Boolean).join(" • "),
    preferredCity: existing?.preferredCity || "Bengaluru",
    goal: existing?.goal || "a founding full-stack internship",
    links: detectedLinks || "",
    education,
    pastCompanies,
    skills,
    interests:
      interests.length > 0
        ? interests
        : ["Applied AI", "DevTools", "B2B SaaS"],
    projects,
    rawResumeText: normalized.slice(0, 12000),
    resumeFileName: fileName,
  };
}

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    file.type.startsWith("text/")
  ) {
    return await file.text();
  }

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
    });
    const pdf = await loadingTask.promise;

    let out = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let y: number | null = null;
      for (const item of content.items) {
        if (!("str" in item)) continue;
        const curY = item.transform?.[5] ?? null;
        if (y !== null && curY !== null && Math.abs(curY - y) > 2) {
          out += "\n";
        }
        out += item.str;
        y = curY;
        if ("hasEOL" in item && item.hasEOL) {
          out += "\n";
          y = null;
        }
      }
      out += "\n";
    }

    const joined = out.trim();
    if (joined.length < 30) {
      throw new Error(
        "Almost no text found in this PDF. A scanned PDF has no text layer — please paste your resume text instead."
      );
    }
    return joined;
  }

  return await file.text();
}

export const SAMPLE_RESUME_TEXT = `Aarav Sharma
aarav.sharma@iitb.ac.in | github.com/aaravsharma | Bengaluru, India

EDUCATION
IIT Bombay — B.Tech Computer Science (2022 – 2026)

EXPERIENCE
Software Engineering Intern, Razorpay (Summer 2025)
- Built real-time merchant onboarding dashboards with React, TypeScript, Next.js, and PostgreSQL.
- Reduced API latency for webhook debugging tools by 35% using Redis caching.

Full-Stack Developer, Campus AI Lab
- Built an open-source LLM evaluation & prompt testing playground using Python, FastAPI, and TypeScript.
- Deployed reproducible Docker containers and CI workflows for model benchmarks.

SKILLS
TypeScript, React, Next.js, Node.js, Python, FastAPI, PostgreSQL, Redis, Docker, Tailwind CSS, Applied AI, LLM, DevTools, Fintech, B2B SaaS`;

export const DEMO_RESUME_TEXT = `Asha Verma
asha.verma@example.com | github.com/ashaverma
Indian Institute of Technology Madras, B.Tech 2027
Skills: Python, React, Machine Learning, SQL
- Built a resume screening tool in Python used by 200 students
- Developed a React dashboard that cut reporting time by 40%`;

export const BLANK_USER_PROFILE: UserProfile = {
  name: "",
  email: "",
  testEmail: "nagoorsaheb718@gmail.com",
  headline: "",
  preferredCity: "",
  goal: "",
  links: "",
  education: [],
  pastCompanies: [],
  skills: [],
  interests: [],
  projects: [],
  rawResumeText: "",
  resumeFileName: undefined,
};

export const DEFAULT_USER_PROFILE: UserProfile = parseResumeText(
  SAMPLE_RESUME_TEXT,
  "sample_resume.txt",
  {
    testEmail: "aarav.sharma@iitb.ac.in",
    preferredCity: "Bengaluru",
    goal: "a founding full-stack internship",
  }
);
