export type Sector =
  | "Applied AI"
  | "DevTools"
  | "B2B SaaS"
  | "Fintech"
  | "Consumer AI";

export type Stage = "Seed" | "Pre-Series A" | "Series A" | "Series B";

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  highlight: string;
}

export interface PublishedInbox {
  email: string;
  label: string;
  source?: string;
}

export interface StartupFounder {
  id: string;
  founderName: string;
  role: string;
  company: string;
  tagline: string;
  sector: Sector;
  stage: Stage;
  city: string;
  techStack: string[];
  domainTags: string[];
  education: string[];
  pastCompanies: string[];
  experienceTimeline: ExperienceItem[];
  bio: string;
  emailPattern: string;
  website: string;
  hiringFocus: string;
  // Enriched verified metadata
  domain?: string;
  signal?: string;
  source?: string;
  checked?: string;
  inboxes?: PublishedInbox[];
  dummy?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  testEmail: string;
  headline: string;
  preferredCity: string;
  goal: string;
  links: string;
  education: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  projects: string[];
  rawResumeText: string;
  resumeFileName?: string;
}

export interface MatchBreakdown {
  domainScore: number; // max 35
  techStackScore: number; // max 30
  backgroundScore: number; // max 20
  stageFitScore: number; // max 15
  totalScore: number; // 0 - 100
  sharedSkills: string[];
  sharedDomains: string[];
  sharedBackground: string[];
  reasons: string[];
}

export interface RankedFounder {
  founder: StartupFounder;
  rank: number;
  match: MatchBreakdown;
}

export type EmailTone = "direct" | "warm" | "brief";

export type OutreachStatus =
  | "Drafted"
  | "Test Sent"
  | "Scheduled"
  | "Followed up"
  | "Replied"
  | "Meeting"
  | "Bounced"
  | "Closed";

export type SavedEmailStatus = "verified" | "published" | "guess";

export interface SavedFounderEmail {
  email: string;
  status: SavedEmailStatus;
}

export interface EmailDraft {
  founderId: string;
  subject: string;
  body: string;
  tone: EmailTone;
  note: string;
  attachResumeMention: boolean;
  isFollowUp?: boolean;
  updatedAt: string;
}

export interface OutreachRecord {
  id: string;
  founderId: string;
  founderName: string;
  company: string;
  sector: Sector;
  city: string;
  subject: string;
  body: string;
  status: OutreachStatus;
  testEmailUsed: string;
  scheduledDay?: string;
  updatedAt: string;
  testSentAt?: string;
  followedAt?: string;
}

export type ScreenId =
  | "onboarding"
  | "ranking"
  | "people"
  | "messages"
  | "tracker";
