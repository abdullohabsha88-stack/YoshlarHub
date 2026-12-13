export type PageRoute =
  | 'home'
  | 'workspace'
  | 'startups'
  | 'jobs'
  | 'grants'
  | 'mentors'
  | 'club'
  | 'about'
  | 'dashboard'
  | 'admin'
  | 'search'
  | 'not-found';

export type ThemeMode = 'light' | 'dark';

export type UserRole = 'youth' | 'minor' | 'mentor' | 'employer' | 'investor' | 'admin';

export type StartupCategory =
  | 'IT va texnologiya'
  | 'Ta’lim'
  | 'Tibbiyot'
  | 'Ekologiya'
  | 'Qishloq xo‘jaligi'
  | 'Moliya'
  | 'Ijtimoiy loyihalar'
  | 'Turizm'
  | 'Ishlab chiqarish'
  | 'Boshqa';

export type StartupStage =
  | 'G‘oya'
  | 'Prototip'
  | 'MVP'
  | 'Ishga tushirilgan'
  | 'Rivojlanayotgan biznes';

export type CollaborationType =
  | 'Hamkor izlayman'
  | 'Mentor izlayman'
  | 'Investor qidiryapman'
  | 'Loyihamni sotish imkoniyatini ko‘rib chiqmoqchiman';

export type ModerationStatus = 'approved' | 'pending' | 'rejected';

export interface Startup {
  id: string;
  name: string;
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  features?: string[];
  roadmap: string;
  category: StartupCategory;
  stage: StartupStage;
  collaborationType: CollaborationType;
  fundingNeeded?: string;
  fundingUsage?: string;
  team: string;
  mediaUrl?: string;
  coverImage?: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  region: string;
  views: number;
  trendingScore?: number;
  status: ModerationStatus;
  createdAt: string;
  isDemo: boolean;
}

export interface StartupDraft {
  step: number;
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  description: string;
  featuresText: string;
  roadmap: string;
  category: StartupCategory;
  stage: StartupStage;
  collaborationType: CollaborationType;
  team: string;
  fundingNeeded: string;
  fundingUsage: string;
  mediaUrl: string;
  authorName: string;
  authorRole: string;
  region: string;
  updatedAt?: string;
}

export interface CollaborationInquiry {
  id: string;
  startupId: string;
  startupName: string;
  senderId: string;
  senderName: string;
  inquiryType: CollaborationType;
  message: string;
  createdAt: string;
  status: 'Yuborildi' | 'Ko‘rib chiqildi';
}

export type JobSection =
  | 'O‘zbekistondagi vakansiyalar'
  | 'Xorijdagi vakansiyalar'
  | 'Remote ishlar'
  | 'Internship va amaliyot'
  | 'Part-time ishlar'
  | 'Boshlang‘ich lavozimlar';

export type ExperienceLevel = 'Tajribasiz' | '1-2 yil' | '3+ yil';

export interface JobVacancy {
  id: string;
  title: string;
  company: string;
  companyAbout: string;
  country: string;
  city: string;
  section: JobSection;
  profession: string;
  workType: 'To‘liq kun' | 'Qisman' | 'Masofaviy' | 'Amaliyot';
  salaryRange: string;
  experienceLevel: ExperienceLevel;
  languageReq: string;
  requirements: string[];
  responsibilities: string[];
  conditions: string[];
  employerContactInfo: string;
  deadline: string;
  status: 'Faol' | 'Muddati tugagan';
  verified: boolean;
  isDemo: boolean;
  employerUid?: string;
}

export type CVTemplateId = 'classic' | 'modern' | 'technical';

export interface CVData {
  templateId?: CVTemplateId;
  fullName: string;
  avatarUrl?: string;
  headline: string;
  objective: string;
  education: string;
  skills: string[];
  languages: string[];
  projects: string;
  certificates: string;
  experience: string;
  portfolioUrl: string;
  region: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  applicantId: string;
  applicantName: string;
  coverNote: string;
  cvSnapshot: CVData;
  status: 'Yuborildi' | 'Ko‘rib chiqilmoqda' | 'Suhbatga chaqirildi';
  createdAt: string;
  employerUid?: string;
}

export type GrantCategory =
  | 'Davlat grantlari'
  | 'Xalqaro grantlar'
  | 'Yoshlar tanlovlari'
  | 'Bepul kurslar'
  | 'Stipendiyalar'
  | 'Startap tanlovlari'
  | 'Subsidiyalar'
  | 'Forumlar va tadbirlar';

export type GrantApplicationStatus =
  | 'Yuborildi'
  | 'Ko‘rib chiqilmoqda'
  | 'Qo‘shimcha ma’lumot kerak'
  | 'Qabul qilindi'
  | 'Rad etildi';

export interface GrantOpportunity {
  id: string;
  title: string;
  organization: string;
  category: GrantCategory;
  shortDesc: string;
  fullDesc: string;
  deadline: string;
  eligibility: string;
  requiredDocs: string[];
  region: string;
  amountOrBenefit: string;
  officialSourceUrl?: string;
  isDemo: boolean;
}

export interface GrantApplication {
  id: string;
  grantId: string;
  grantTitle: string;
  organization: string;
  applicantId: string;
  fullName: string;
  institution: string;
  contactInfo: string;
  projectDescription: string;
  docsConfirmed: boolean;
  attachmentNote: string;
  status: GrantApplicationStatus;
  createdAt: string;
}

export type MentorDirection =
  | 'Startup'
  | 'Biznes'
  | 'IT'
  | 'Xorijda ta’lim'
  | 'Karyera'
  | 'Moliya'
  | 'Ingliz tili'
  | 'Ilm-fan';

export interface MentorProfile {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  direction: MentorDirection;
  helpTopics: string[];
  bio: string;
  avatarUrl?: string;
  region: string;
  approved: boolean;
  publicHandle: string;
  isDemo: boolean;
}

export interface MentorshipRequest {
  id: string;
  mentorId: string;
  mentorName: string;
  userId: string;
  userName: string;
  topic: string;
  message: string;
  status: 'Kutilmoqda' | 'Tasdiqlandi' | 'Yakunlandi';
  createdAt: string;
}

export type ClubCategory =
  | 'Dasturlash'
  | 'Biznes va tadbirkorlik'
  | 'Ingliz tili'
  | 'Moliya va iqtisodiyot'
  | 'Muhandislik'
  | 'Dizayn'
  | 'Ilm-fan'
  | 'Kitobxonlik'
  | 'Liderlik'
  | 'Shaxsiy rivojlanish';

export type ClubContentType =
  | 'Maqola'
  | 'Qisqa bilim kartasi'
  | 'Amaliy keys'
  | 'Savol-javob'
  | 'O‘quv materiali'
  | 'Tadbir';

export interface ClubComment {
  id: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface ClubArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: ClubCategory;
  contentType: ClubContentType;
  authorId: string;
  authorName: string;
  readMinutes: number;
  createdAt: string;
  comments: ClubComment[];
  isDemo: boolean;
}

export interface InterestGroup {
  id: string;
  name: string;
  category: ClubCategory;
  description: string;
  region: string;
  memberCount: number;
  nextEvent?: string;
  isDemo: boolean;
}

export interface SafetyReport {
  id: string;
  targetType: 'startup' | 'job' | 'article' | 'user';
  targetId: string;
  targetTitle: string;
  reason: string;
  reporterName: string;
  status: 'Yangi' | 'Ko‘rib chiqilmoqda' | 'Hal qilindi';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  age: number;
  isMinor: boolean;
  hidePrivateContacts: boolean;
  region: string;
  district: string;
  bio: string;
  skills: string[];
  interests: ClubCategory[];
  blocked: boolean;
  avatarUrl?: string;
}

export interface AppSettings {
  activeRegion: string;
  language: 'uz' | 'ru' | 'en';
  minorSafetyStrictMode: boolean;
  requireForeignJobVerification: boolean;
}

export interface AppState {
  schemaVersion?: number;
  theme?: ThemeMode;
  recentSearches?: string[];
  startupDraft?: StartupDraft | null;
  currentUser: UserProfile | null;
  users: UserProfile[];
  startups: Startup[];
  collaborations: CollaborationInquiry[];
  jobs: JobVacancy[];
  jobApplications: JobApplication[];
  grants: GrantOpportunity[];
  grantApplications: GrantApplication[];
  mentors: MentorProfile[];
  mentorshipRequests: MentorshipRequest[];
  articles: ClubArticle[];
  groups: InterestGroup[];
  joinedGroupIds: string[];
  savedStartupIds: string[];
  savedJobIds: string[];
  savedArticleIds: string[];
  cv: CVData;
  reports: SafetyReport[];
  notifications: NotificationItem[];
  settings: AppSettings;
}
