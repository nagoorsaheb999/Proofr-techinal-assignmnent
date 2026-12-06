import {
  MatchBreakdown,
  RankedFounder,
  StartupFounder,
  UserProfile,
} from "@/types";

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function findOverlap(userItems: string[], founderItems: string[]): string[] {
  const userSet = new Set(userItems.map(normalize));
  const matches: string[] = [];
  for (const item of founderItems) {
    const norm = normalize(item);
    if (
      userSet.has(norm) ||
      userItems.some((u) => {
        const nu = normalize(u);
        return (
          (nu.length > 2 && norm.includes(nu)) ||
          (norm.length > 2 && nu.includes(norm))
        );
      })
    ) {
      matches.push(item);
    }
  }
  return Array.from(new Set(matches));
}

export function scoreFounderMatch(
  profile: UserProfile,
  founder: StartupFounder
): MatchBreakdown {
  // 1. Domain / Sector Overlap (max 35)
  const founderDomains = [founder.sector, ...founder.domainTags];
  const sharedDomains = findOverlap(profile.interests, founderDomains);
  const domainScore = Math.min(
    35,
    sharedDomains.length * 12 + (sharedDomains.length > 0 ? 11 : 6)
  );

  // 2. Tech Stack Match (max 30)
  const sharedSkills = findOverlap(profile.skills, founder.techStack);
  const techStackScore = Math.min(
    30,
    sharedSkills.length * 8 + (sharedSkills.length > 0 ? 6 : 4)
  );

  // 3. Background & Education Signals (max 20)
  const userBg = [...profile.education, ...profile.pastCompanies];
  const founderBg = [...founder.education, ...founder.pastCompanies];
  const sharedBackground = findOverlap(userBg, founderBg);
  let backgroundScore = Math.min(20, sharedBackground.length * 10);
  if (
    backgroundScore === 0 &&
    profile.education.length > 0 &&
    founder.education.length > 0
  ) {
    backgroundScore = 5;
  }

  // 4. Startup Stage, City & Momentum Fit (max 15)
  const stageWeights: Record<StartupFounder["stage"], number> = {
    Seed: 10,
    "Pre-Series A": 9,
    "Series A": 8,
    "Series B": 7,
  };
  let stageFitScore = stageWeights[founder.stage] ?? 8;

  const prefCity = (profile.preferredCity || "")
    .trim()
    .toLowerCase()
    .replace("bangalore", "bengaluru");
  const cityMatch =
    Boolean(prefCity) &&
    founder.city.toLowerCase().replace("bangalore", "bengaluru") === prefCity;
  if (cityMatch) stageFitScore += 3;

  const hasMomentum = /2026|F25|F26|W26/i.test(founder.signal || "");
  if (hasMomentum) stageFitScore += 2;

  stageFitScore = Math.min(15, stageFitScore);

  const totalScore = Math.min(
    99,
    domainScore + techStackScore + backgroundScore + stageFitScore
  );

  const reasons: string[] = [];
  if (sharedBackground.length > 0) {
    reasons.push(`Shared background: ${sharedBackground.slice(0, 2).join(", ")}`);
  }
  if (sharedSkills.length > 0) {
    reasons.push(`Shared stack: ${sharedSkills.slice(0, 3).join(", ")}`);
  }
  if (sharedDomains.length > 0) {
    reasons.push(`Domain overlap in ${sharedDomains.slice(0, 2).join(" & ")}`);
  }
  if (cityMatch) {
    reasons.push(`Based in ${founder.city}, your preferred city`);
  }
  if (hasMomentum && founder.signal) {
    reasons.push(`Recent momentum: ${founder.signal}`);
  }
  if (reasons.length === 0) {
    reasons.push(`${founder.stage} ${founder.sector} team in ${founder.city}`);
  }

  return {
    domainScore,
    techStackScore,
    backgroundScore,
    stageFitScore,
    totalScore,
    sharedSkills,
    sharedDomains,
    sharedBackground,
    reasons,
  };
}

export function rankFounders(
  profile: UserProfile,
  founders: StartupFounder[]
): RankedFounder[] {
  const scored = founders.map((founder) => ({
    founder,
    match: scoreFounderMatch(profile, founder),
  }));

  scored.sort((a, b) => {
    if (b.match.totalScore !== a.match.totalScore) {
      return b.match.totalScore - a.match.totalScore;
    }
    return a.founder.company.localeCompare(b.founder.company);
  });

  return scored.map((item, idx) => ({
    founder: item.founder,
    match: item.match,
    rank: idx + 1,
  }));
}
