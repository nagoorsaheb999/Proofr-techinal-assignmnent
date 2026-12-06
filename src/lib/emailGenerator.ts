import {
  EmailDraft,
  EmailTone,
  OutreachRecord,
  RankedFounder,
  UserProfile,
} from "@/types";

const lowerFirst = (s: string) =>
  /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
const stripEnd = (s: string) => s.replace(/[.;\s]+$/, "");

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
  const me = profile.name || "[your name]";
  const myCollege = profile.education[0] || "";
  const what = lowerFirst(stripEnd(founder.tagline));

  let hook: string;
  if (match.sharedBackground.length > 0) {
    hook = `We both have ${match.sharedBackground[0]} in our background, and I've been following what you're building at ${founder.company}: ${what}.`;
  } else {
    hook = `I've been following ${founder.company} and your work on ${what}.`;
  }
  if (note.trim()) {
    hook += ` ${stripEnd(note.trim())}.`;
  }

  const bestProject = profile.projects[0];
  const who = `I'm ${me}${myCollege ? `, from ${myCollege}` : ""}.`;
  const proof = bestProject
    ? `${who} The most relevant thing I've built: ${lowerFirst(stripEnd(bestProject))}.`
    : profile.pastCompanies.length > 0
    ? `${who} Previously I worked at ${profile.pastCompanies[0]} with ${profile.skills.slice(0, 3).join(", ")}.`
    : `${who} I build full-stack products with ${profile.skills.slice(0, 3).join(", ")}.`;

  const fitSkills = match.sharedSkills.slice(0, 3);
  const fit =
    fitSkills.length > 0
      ? `I work with ${fitSkills.join(", ")} and would love to put that to use on your team.`
      : "";

  const resumeLine = attachResumeMention
    ? `I've attached my resume (${profile.resumeFileName || "resume.pdf"}) for context.`
    : "";

  const ask = `I'm looking for ${goal}. Would you be open to a 15-minute chat next week? I'm also happy to take on a small trial task first.`;

  const sign = [
    tone === "warm" ? "Warm regards," : "Thanks,",
    me,
    profile.links || profile.headline,
  ]
    .filter(Boolean)
    .join("\n");

  const subjectBase =
    match.sharedBackground.length > 0
      ? `${match.sharedBackground[0]} → ${founder.company}: ${goal.replace(/^an? /i, "")}`
      : `${founder.company}: ${goal.replace(/^an? /i, "")} (${fitSkills[0] || profile.skills[0] || "Full-stack"})`;

  let paragraphs: string[];
  if (tone === "brief") {
    paragraphs = [
      `Hi ${firstName},`,
      hook,
      proof,
      `Open to a 15-minute chat about ${goal}?`,
      sign,
    ];
  } else if (tone === "warm") {
    paragraphs = [
      `Hi ${firstName},`,
      "I hope your week is going well.",
      hook,
      [proof, fit, resumeLine].filter(Boolean).join(" "),
      ask,
      sign,
    ];
  } else {
    paragraphs = [
      `Hi ${firstName},`,
      hook,
      [proof, fit, resumeLine].filter(Boolean).join(" "),
      ask,
      sign,
    ];
  }

  return {
    founderId: founder.id,
    subject: subjectBase[0].toUpperCase() + subjectBase.slice(1),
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
  return {
    subject: `Re: ${record.subject.replace(/^Re:\s*/i, "")}`,
    body: `Hi ${firstName},\n\nFollowing up on my note about ${record.company}. I know your inbox is busy, so a one-line reply is plenty. If it helps, I can send a short piece of work specific to ${record.company} before we talk.\n\nThanks,\n${profile.name || ""}`,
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
