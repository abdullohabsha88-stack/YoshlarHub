import type {
  AppState,
  ClubArticle,
  ClubCategory,
  CVData,
  GrantOpportunity,
  InterestGroup,
  JobSection,
  JobVacancy,
  MentorProfile,
  Startup,
  UserProfile,
} from '../types';

export interface StartupFilters {
  query?: string;
  category?: string;
  stage?: string;
  collaborationType?: string;
  region?: string;
  includeUnapproved?: boolean;
}

export type StartupSortMode = 'newest' | 'trending' | 'savedOnly';

export function filterStartups(startups: Startup[], filters: StartupFilters): Startup[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  return startups.filter((item) => {
    if (!filters.includeUnapproved && item.status !== 'approved') return false;
    if (filters.category && filters.category !== 'Barchasi' && item.category !== filters.category) return false;
    if (filters.stage && filters.stage !== 'Barchasi' && item.stage !== filters.stage) return false;
    if (
      filters.collaborationType &&
      filters.collaborationType !== 'Barchasi' &&
      item.collaborationType !== filters.collaborationType
    ) {
      return false;
    }
    if (filters.region && filters.region !== 'Barchasi' && item.region !== filters.region) return false;
    if (q) {
      const featuresHay = (item.features ?? []).join(' ');
      const hay = `${item.name} ${item.tagline} ${item.description} ${item.category} ${item.authorName} ${item.region} ${featuresHay}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortStartups(
  startups: Startup[],
  mode: StartupSortMode,
  savedIds: string[] = []
): Startup[] {
  const list = mode === 'savedOnly' ? startups.filter((s) => savedIds.includes(s.id)) : [...startups];
  if (mode === 'trending') {
    return list.sort((a, b) => (b.trendingScore ?? b.views) - (a.trendingScore ?? a.views));
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export interface JobFilters {
  query?: string;
  section?: JobSection | 'Barchasi';
  country?: string;
  city?: string;
  company?: string;
  profession?: string;
  workType?: string;
  experienceLevel?: string;
  languageReq?: string;
  salaryQuery?: string;
}

export function filterJobs(jobs: JobVacancy[], filters: JobFilters): JobVacancy[] {
  const q = (filters.query ?? '').trim().toLowerCase();
  const salaryQ = (filters.salaryQuery ?? '').trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.section && filters.section !== 'Barchasi' && job.section !== filters.section) return false;
    if (filters.country && filters.country !== 'Barchasi' && job.country !== filters.country) return false;
    if (filters.city && filters.city !== 'Barchasi' && job.city !== filters.city) return false;
    if (filters.company && filters.company !== 'Barchasi' && job.company !== filters.company) return false;
    if (filters.profession && filters.profession !== 'Barchasi' && job.profession !== filters.profession) return false;
    if (filters.workType && filters.workType !== 'Barchasi' && job.workType !== filters.workType) return false;
    if (filters.experienceLevel && filters.experienceLevel !== 'Barchasi' && job.experienceLevel !== filters.experienceLevel) {
      return false;
    }
    if (
      filters.languageReq &&
      filters.languageReq !== 'Barchasi' &&
      !job.languageReq.toLowerCase().includes(filters.languageReq.toLowerCase())
    ) {
      return false;
    }
    if (salaryQ && !job.salaryRange.toLowerCase().includes(salaryQ)) return false;
    if (q) {
      const hay = `${job.title} ${job.company} ${job.city} ${job.country} ${job.profession} ${job.requirements.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface DeadlineUrgency {
  daysLeft: number;
  isUrgent: boolean;
  isExpired: boolean;
  label: string;
}

export function getGrantDeadlineUrgency(deadlineIso: string, referenceDate: Date = new Date()): DeadlineUrgency {
  const target = new Date(`${deadlineIso}T23:59:59`);
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  if (Number.isNaN(target.getTime())) {
    return { daysLeft: 99, isUrgent: false, isExpired: false, label: deadlineIso };
  }
  const diffMs = target.getTime() - ref.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) {
    return { daysLeft, isUrgent: false, isExpired: true, label: 'Muddat tugagan' };
  }
  if (daysLeft <= 14) {
    return {
      daysLeft,
      isUrgent: true,
      isExpired: false,
      label: daysLeft === 0 ? 'Bugun oxirgi kun' : `Muddat yaqinlashmoqda (${daysLeft} kun qoldi)`,
    };
  }
  return {
    daysLeft,
    isUrgent: false,
    isExpired: false,
    label: `${daysLeft} kun qoldi`,
  };
}

export function calculateProfileCompleteness(user: UserProfile | null, cv: CVData): number {
  if (!user) return 0;
  let score = 0;
  const totalChecks = 8;
  if (user.name.trim().length > 2) score += 1;
  if (user.region.trim().length > 0) score += 1;
  if (user.bio.trim().length >= 10) score += 1;
  if (user.skills.length >= 2) score += 1;
  if (user.interests.length >= 1) score += 1;
  if (cv.objective.trim().length >= 10) score += 1;
  if (cv.education.trim().length >= 5) score += 1;
  if (cv.experience.trim().length >= 5 || cv.projects.trim().length >= 5) score += 1;
  return Math.round((score / totalChecks) * 100);
}

export interface GlobalSearchResults {
  startups: Startup[];
  jobs: JobVacancy[];
  grants: GrantOpportunity[];
  mentors: MentorProfile[];
  articles: ClubArticle[];
  groups: InterestGroup[];
}

export function globalSearch(state: AppState, rawQuery: string): GlobalSearchResults {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      startups: [],
      jobs: [],
      grants: [],
      mentors: [],
      articles: [],
      groups: [],
    };
  }

  return {
    startups: state.startups.filter(
      (s) =>
        s.status === 'approved' &&
        `${s.name} ${s.tagline} ${s.category} ${s.description} ${s.region} ${(s.features ?? []).join(' ')}`
          .toLowerCase()
          .includes(q)
    ),
    jobs: state.jobs.filter((j) =>
      `${j.title} ${j.company} ${j.city} ${j.country} ${j.profession} ${j.section}`.toLowerCase().includes(q)
    ),
    grants: state.grants.filter((g) =>
      `${g.title} ${g.organization} ${g.category} ${g.shortDesc} ${g.region}`.toLowerCase().includes(q)
    ),
    mentors: state.mentors.filter(
      (m) =>
        m.approved &&
        `${m.name} ${m.specialty} ${m.direction} ${m.helpTopics.join(' ')} ${m.bio}`.toLowerCase().includes(q)
    ),
    articles: state.articles.filter((a) =>
      `${a.title} ${a.summary} ${a.category} ${a.contentType} ${a.authorName}`.toLowerCase().includes(q)
    ),
    groups: state.groups.filter((gr) =>
      `${gr.name} ${gr.category} ${gr.description} ${gr.region}`.toLowerCase().includes(q)
    ),
  };
}

export function getSearchSuggestions(): string[] {
  return ['Andijon', 'React', 'Agro', 'IELTS', 'Startap', 'Stipendiya', 'Mentor', 'IoT'];
}

export function getPersonalizedRecommendations(
  user: UserProfile | null,
  startups: Startup[],
  jobs: JobVacancy[],
  articles: ClubArticle[]
): {
  recommendedStartups: Startup[];
  recommendedJobs: JobVacancy[];
  recommendedArticles: ClubArticle[];
} {
  const approvedStartups = startups.filter((s) => s.status === 'approved');
  if (!user || (user.interests.length === 0 && user.skills.length === 0)) {
    return {
      recommendedStartups: approvedStartups.slice(0, 3),
      recommendedJobs: jobs.slice(0, 3),
      recommendedArticles: articles.slice(0, 3),
    };
  }

  const interestsLower = user.interests.map((i) => i.toLowerCase());
  const skillsLower = user.skills.map((s) => s.toLowerCase());

  const scoreText = (text: string, category?: string): number => {
    const lower = text.toLowerCase();
    let score = 0;
    for (const interest of interestsLower) {
      if (lower.includes(interest) || (category && category.toLowerCase().includes(interest))) score += 3;
      if (interest.includes('dasturlash') && (lower.includes('it') || lower.includes('texnologiya') || lower.includes('react') || lower.includes('python'))) {
        score += 2;
      }
      if (interest.includes('biznes') && (lower.includes('startap') || lower.includes('tadbirkor') || lower.includes('moliya'))) {
        score += 2;
      }
    }
    for (const skill of skillsLower) {
      if (lower.includes(skill)) score += 2;
    }
    return score;
  };

  const recommendedStartups = [...approvedStartups]
    .sort((a, b) => scoreText(`${a.name} ${a.tagline} ${a.description}`, a.category) - scoreText(`${b.name} ${b.tagline} ${b.description}`, b.category))
    .reverse()
    .slice(0, 3);

  const recommendedJobs = [...jobs]
    .sort((a, b) => scoreText(`${a.title} ${a.profession} ${a.requirements.join(' ')}`) - scoreText(`${b.title} ${b.profession} ${b.requirements.join(' ')}`))
    .reverse()
    .slice(0, 3);

  const recommendedArticles = [...articles]
    .sort(
      (a, b) =>
        scoreText(`${a.title} ${a.summary} ${a.category}`, a.category) -
        scoreText(`${b.title} ${b.summary} ${b.category}`, b.category)
    )
    .reverse()
    .slice(0, 3);

  return {
    recommendedStartups,
    recommendedJobs,
    recommendedArticles,
  };
}

export function canPerformFinancialOrInvestmentAction(user: UserProfile | null): {
  allowed: boolean;
  reason?: string;
} {
  if (!user) {
    return {
      allowed: false,
      reason: 'Hamkorlik yoki investitsiya qiziqishini bildirish uchun avval demo tizimga kiring.',
    };
  }
  if (user.isMinor || user.age < 18) {
    return {
      allowed: false,
      reason:
        'Xavfsizlik qoidasi: Voyaga yetmagan foydalanuvchilar (18 yoshdan kichik) investitsiya yoki moliyaviy bitim so‘rovlarini yubora olmaydi. Siz mentor yoki jamoa hamkorligi bo‘yicha murojaat qilishingiz mumkin.',
    };
  }
  return { allowed: true };
}

export function getPublicSafeUserDisplay(user: UserProfile): {
  displayName: string;
  regionLabel: string;
  contactVisibilityNote: string;
} {
  return {
    displayName: user.name,
    regionLabel: user.region,
    contactVisibilityNote:
      user.isMinor || user.hidePrivateContacts
        ? 'Shaxsiy telefon va manzil xavfsizlik sababli yashirilgan'
        : 'Faqat platforma ichidagi so‘rovlar orqali aloqa',
  };
}

export function isValidClubCategory(value: string): value is ClubCategory {
  const valid: ClubCategory[] = [
    'Dasturlash',
    'Biznes va tadbirkorlik',
    'Ingliz tili',
    'Moliya va iqtisodiyot',
    'Muhandislik',
    'Dizayn',
    'Ilm-fan',
    'Kitobxonlik',
    'Liderlik',
    'Shaxsiy rivojlanish',
  ];
  return valid.includes(value as ClubCategory);
}

export function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function toAsciiStatus(status: string): string {
  return status
    .replace(/o‘/g, 'o')
    .replace(/O‘/g, 'O')
    .replace(/‘/g, '')
    .replace(/’/g, '');
}

export function fromAsciiStatus(status: string): string {
  const map: Record<string, string> = {
    'Korib chiqildi': 'Ko‘rib chiqildi',
    'Korib chiqilmoqda': 'Ko‘rib chiqilmoqda',
    'Qoshimcha malumot kerak': 'Qo‘shimcha ma’lumot kerak',
  };
  return map[status] ?? status;
}

