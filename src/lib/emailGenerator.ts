import {
  EmailDraft,
  EmailTone,
  OutreachRecord,
  RankedFounder,
  UserProfile,
} from "@/types";

const lowerFirst = (s: string) =>
  /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const stripEnd = (s: string) => s.replace(/[.;,\s]+$/, "");

function toTitleCaseIfAllCaps(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "[Your Name]";
  if (trimmed === trimmed.toUpperCase()) {
    return trimmed.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return trimmed;
}

function cleanCollegeName(raw: string): string {
  return raw
    .replace(
      /\s*\(?\s*(?:\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2}\b.*$/i,
      ""
    )
    .replace(/[,;:\-\s]+$/, "")
    .trim();
}

export function generateGroundedEmail(
  profile: UserProfile,
  ranked: RankedFounder,
  opts: {
    tone?: EmailTone;
    note?: string;
    attachResumeMention?: boolean;
  } = {}
): EmailDraft {
  const { founder, match } = ranked;
  const tone = opts.tone || "direct";
  const note = opts.note || "";
  const attachResumeMention = opts.attachResumeMention ?? true;

  const firstName = founder.founderName.split(" ")[0];
  const goal = profile.goal?.trim() || "a founding full-stack internship";
  const me = toTitleCaseIfAllCaps(profile.name || "");
  const myCollege = profile.education[0]
    ? cleanCollegeName(profile.education[0])
    : "";
  const what = lowerFirst(stripEnd(founder.tagline));

  let opener: string;
  if (match.sharedBackground.length > 0) {
    opener = `I noticed our shared connection to ${match.sharedBackground[0]} and have been following ${founder.company}'s work on ${what}.`;
  } else {
    opener = `I've been following ${founder.company}'s work on ${what} and really admire what your team is building.`;
  }
  if (note.trim()) {
    opener += ` ${stripEnd(note.trim())}.`;
  }

  const intro = myCollege
    ? `I'm ${me}, a student at ${myCollege}.`
    : `I'm ${me}.`;

  const fitSkills = match.sharedSkills.slice(0, 3);
  const stackPhrase =
    fitSkills.length > 0
      ? fitSkills.join(", ")
      : profile.skills.slice(0, 3).join(", ");

  const bestProject = (() => {
    if (!profile.projects.length) return "";
    const targetTerms = [
      ...founder.techStack,
      ...founder.domainTags,
      founder.sector,
    ].map((t) => t.toLowerCase());
    return [...profile.projects].sort((a, b) => {
      const score = (p: string) =>
        targetTerms.filter((t) => p.toLowerCase().includes(t)).length;
      return score(b) - score(a);
    })[0];
  })();

  let proof = "";
  if (bestProject) {
    const dashIdx = bestProject.indexOf(" — ");
    if (dashIdx > 0) {
      const projName = bestProject.slice(0, dashIdx).trim();
      const projDetail = lowerFirst(stripEnd(bestProject.slice(dashIdx + 3)));
      proof = `Recently, I built ${projName}, where I ${projDetail}${
        stackPhrase ? ` using ${stackPhrase}` : ""
      }.`;
    } else {
      const cleanedProj = lowerFirst(stripEnd(bestProject));
      proof = `Recently, I ${cleanedProj}${
        stackPhrase ? ` using ${stackPhrase}` : ""
      }.`;
    }
  } else if (profile.pastCompanies.length > 0) {
    proof = `Previously, I worked on ${profile.pastCompanies[0]}${
      stackPhrase ? ` building with ${stackPhrase}` : ""
    }.`;
  } else if (stackPhrase) {
    proof = `I've been building full-stack projects with ${stackPhrase}.`;
  }

  const backgroundParagraph = [intro, proof].filter(Boolean).join(" ");

  const resumePart = attachResumeMention
    ? "I've attached my resume for context — "
    : "";

  const ask =
    tone === "brief"
      ? `I'm looking for ${goal}. ${resumePart}would you be open to a quick 15-minute chat next week?`
      : `I'm looking for ${goal} where I can contribute from day one. ${resumePart}would you be open to a brief 15-minute chat next week? I'd also be glad to take on a small trial task first.`;

  const signOff = tone === "warm" ? "Warm regards," : "Best,";
  const footer = [signOff, me, profile.links].filter(Boolean).join("\n");

  const subjectGoal = goal.replace(/^an?\s+/i, "");
  const subject =
    match.sharedBackground.length > 0
      ? `${match.sharedBackground[0]} → ${founder.company}: ${subjectGoal}`
      : `${founder.company} — ${subjectGoal}${
          fitSkills[0] ? ` (${fitSkills[0]})` : ""
        }`;

  let paragraphs: string[];
  if (tone === "brief") {
    paragraphs = [`Hi ${firstName},`, opener, backgroundParagraph, ask, footer];
  } else if (tone === "warm") {
    paragraphs = [
      `Hi ${firstName},`,
      "Hope you're having a great week.",
      opener,
      backgroundParagraph,
      ask,
      footer,
    ];
  } else {
    paragraphs = [`Hi ${firstName},`, opener, backgroundParagraph, ask, footer];
  }

  return {
    founderId: founder.id,
    subject: subject[0].toUpperCase() + subject.slice(1),
    body: paragraphs.join("\n\n"),
    tone,
    note,
    attachResumeMention,
    updatedAt: new Date().toISOString(),
  };
}

export function generateFollowUpEmail(
  profile: UserProfile,
  record: OutreachRecord
): { subject: string; body: string } {
  const firstName = record.founderName.split(" ")[0];
  const me = toTitleCaseIfAllCaps(profile.name || "");
  return {
    subject: `Re: ${record.subject.replace(/^Re:\s*/i, "")}`,
    body: `Hi ${firstName},\n\nFollowing up briefly on my note about ${record.company}. I know your inbox is busy, so a quick one-line reply is plenty — happy to share a short product or engineering note tailored to ${record.company} if helpful.\n\nBest,\n${me}`,
  };
}

export interface EmailCandidate {
  pattern: string;
  email: string;
}

export function generateEmailPatterns(
  fullName: string,
  domain: string
): EmailCandidate[] {
  const parts = fullName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z ]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length || !domain) return [];
  const f = parts[0];
  const l = parts.length > 1 ? parts[parts.length - 1] : "";
  const raw: [string, string][] = [["first", f]];
  if (l) {
    raw.push(
      ["first.last", `${f}.${l}`],
      ["firstlast", `${f}${l}`],
      ["flast", `${f[0]}${l}`],
      ["firstl", `${f}${l[0]}`],
      ["f.last", `${f[0]}.${l}`],
      ["last", l]
    );
  }
  return raw.map(([pattern, local]) => ({
    pattern,
    email: `${local}@${domain}`,
  }));
}

export function inferEmailPattern(
  knownName: string,
  knownEmail: string
): string | null {
  const d = knownEmail.split("@")[1];
  if (!d) return null;
  const hit = generateEmailPatterns(knownName, d).find(
    (c) => c.email === knownEmail.toLowerCase().trim()
  );
  return hit ? hit.pattern : null;
}

export function cleanDomain(s: string): string {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "");
}

export function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test((s || "").trim());
}
