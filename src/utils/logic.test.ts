import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateProfileCompleteness,
  canPerformFinancialOrInvestmentAction,
  clampStr,
  filterJobs,
  filterStartups,
  fromAsciiStatus,
  getGrantDeadlineUrgency,
  getPersonalizedRecommendations,
  globalSearch,
  sortStartups,
  toAsciiStatus,
} from './logic';
import {
  LEGACY_STORAGE_KEY_V1,
  loadAppState,
  pushRecentSearch,
  STORAGE_KEY_V2,
  type StorageLike,
} from '../services/storage';
import { INITIAL_SEED_STATE } from '../data/seedData';
import type { AppState, CVData, JobVacancy, Startup, UserProfile } from '../types';

const sampleCV: CVData = {
  templateId: 'classic',
  fullName: 'Azizbek Rahimov',
  headline: 'Frontend Developer',
  objective: 'Zamonaviy veb-ilovalarni ishlab chiqishda ishtirok etish',
  education: 'Andijon davlat universiteti',
  skills: ['React', 'TypeScript'],
  languages: ['O‘zbek', 'Ingliz B2'],
  projects: 'YoshlarHub demo loyiha',
  certificates: 'IT Park sertifikat',
  experience: '1 yil amaliyot',
  portfolioUrl: 'https://example.uz',
  region: 'Andijon viloyati',
};

const sampleUser: UserProfile = {
  id: 'u-1',
  name: 'Azizbek Rahimov',
  email: 'azizbek@example.uz',
  role: 'youth',
  age: 20,
  isMinor: false,
  hidePrivateContacts: true,
  region: 'Andijon viloyati',
  district: 'Andijon shahri',
  bio: 'Yosh dasturchi va startap ishqibozi.',
  skills: ['React', 'TypeScript'],
  interests: ['Dasturlash', 'Biznes va tadbirkorlik'],
  blocked: false,
};

const sampleStartups: Startup[] = [
  {
    id: 's-1',
    name: 'AgroSensor',
    tagline: 'Aqlli sug‘orish',
    description: 'Andijon fermerlari uchun IoT sensor.',
    problem: 'Suv isrofi',
    solution: 'Avtomatik nazorat',
    features: ['Real-time namlik'],
    roadmap: 'Pilot',
    category: 'Qishloq xo‘jaligi',
    stage: 'Prototip',
    collaborationType: 'Investor qidiryapman',
    team: '3 kishi',
    authorId: 'u-1',
    authorName: 'Azizbek',
    authorRole: 'Asoschi',
    region: 'Andijon viloyati',
    views: 120,
    trendingScore: 70,
    status: 'approved',
    createdAt: '2026-05-01',
    isDemo: true,
  },
  {
    id: 's-2',
    name: 'CodeBridge',
    tagline: 'IT ta’lim',
    description: 'Dasturlash bo‘yicha amaliy mentorlik.',
    problem: 'Amaliyot yetishmasligi',
    solution: 'Real loyihalar',
    features: ['Kod tekshiruvi'],
    roadmap: 'MVP',
    category: 'IT va texnologiya',
    stage: 'MVP',
    collaborationType: 'Hamkor izlayman',
    team: '2 kishi',
    authorId: 'u-2',
    authorName: 'Madina',
    authorRole: 'Asoschi',
    region: 'Toshkent shahri',
    views: 95,
    trendingScore: 95,
    status: 'pending',
    createdAt: '2026-05-02',
    isDemo: true,
  },
];

const sampleJobs: JobVacancy[] = [
  {
    id: 'j-1',
    title: 'Junior React Dasturchi',
    company: 'Andijon Tech',
    companyAbout: 'Texnologiya kompaniyasi',
    country: 'O‘zbekiston',
    city: 'Andijon',
    section: 'O‘zbekistondagi vakansiyalar',
    profession: 'Dasturlash',
    workType: 'To‘liq kun',
    salaryRange: '5 000 000 - 8 000 000 so‘m',
    experienceLevel: 'Tajribasiz',
    languageReq: 'O‘zbek, Ingliz B1',
    requirements: ['React', 'TypeScript'],
    responsibilities: ['UI yaratish'],
    conditions: ['Ofis Andijonda'],
    employerContactInfo: 'hr@example.uz',
    deadline: '2026-06-30',
    status: 'Faol',
    verified: true,
    isDemo: true,
  },
  {
    id: 'j-2',
    title: 'Remote QA Tester',
    company: 'Global Soft',
    companyAbout: 'Xalqaro jamoa',
    country: 'Polsha',
    city: 'Varshava (Remote)',
    section: 'Xorijdagi vakansiyalar',
    profession: 'Sifat nazorati',
    workType: 'Masofaviy',
    salaryRange: '$800 - $1200',
    experienceLevel: '1-2 yil',
    languageReq: 'Ingliz B2',
    requirements: ['Manual QA'],
    responsibilities: ['Test yozish'],
    conditions: ['Masofaviy'],
    employerContactInfo: 'talent@example.com',
    deadline: '2026-07-15',
    status: 'Faol',
    verified: false,
    isDemo: true,
  },
];

test('filterStartups hides unapproved by default and filters by category & query', () => {
  const defaultList = filterStartups(sampleStartups, {});
  assert.equal(defaultList.length, 1);
  assert.equal(defaultList[0].id, 's-1');

  const adminList = filterStartups(sampleStartups, { includeUnapproved: true, category: 'IT va texnologiya' });
  assert.equal(adminList.length, 1);
  assert.equal(adminList[0].id, 's-2');
});

test('sortStartups supports trending, newest, and savedOnly sorting', () => {
  const byTrending = sortStartups(sampleStartups, 'trending');
  assert.equal(byTrending[0].id, 's-2');

  const byNewest = sortStartups(sampleStartups, 'newest');
  assert.equal(byNewest[0].id, 's-2');

  const savedOnly = sortStartups(sampleStartups, 'savedOnly', ['s-1']);
  assert.equal(savedOnly.length, 1);
  assert.equal(savedOnly[0].id, 's-1');
});

test('filterJobs filters by section, country, company, and search query', () => {
  const uzJobs = filterJobs(sampleJobs, { section: 'O‘zbekistondagi vakansiyalar', company: 'Andijon Tech', query: 'React' });
  assert.equal(uzJobs.length, 1);
  assert.equal(uzJobs[0].id, 'j-1');

  const unverifiedForeign = filterJobs(sampleJobs, { country: 'Polsha' });
  assert.equal(unverifiedForeign.length, 1);
  assert.equal(unverifiedForeign[0].verified, false);
});

test('getGrantDeadlineUrgency flags approaching deadlines within 14 days', () => {
  const ref = new Date(2026, 11, 12); // Dec 12, 2026
  const urgent = getGrantDeadlineUrgency('2026-12-20', ref);
  assert.equal(urgent.isUrgent, true);
  assert.equal(urgent.isExpired, false);
  assert.ok(urgent.label.includes('Muddat yaqinlashmoqda'));

  const future = getGrantDeadlineUrgency('2027-02-10', ref);
  assert.equal(future.isUrgent, false);
  assert.equal(future.isExpired, false);

  const expired = getGrantDeadlineUrgency('2026-12-01', ref);
  assert.equal(expired.isExpired, true);
});

test('calculateProfileCompleteness computes expected percentage', () => {
  assert.equal(calculateProfileCompleteness(null, sampleCV), 0);
  assert.equal(calculateProfileCompleteness(sampleUser, sampleCV), 100);
});

test('canPerformFinancialOrInvestmentAction blocks minors under 18', () => {
  const minorUser: UserProfile = { ...sampleUser, age: 16, isMinor: true, role: 'minor' };
  const checkMinor = canPerformFinancialOrInvestmentAction(minorUser);
  assert.equal(checkMinor.allowed, false);
  assert.ok(checkMinor.reason && checkMinor.reason.includes('18 yoshdan kichik'));

  const checkAdult = canPerformFinancialOrInvestmentAction(sampleUser);
  assert.equal(checkAdult.allowed, true);
});

test('globalSearch finds matches across categories and getPersonalizedRecommendations ranks relevant items', () => {
  const mockState = {
    currentUser: sampleUser,
    users: [sampleUser],
    startups: sampleStartups,
    collaborations: [],
    jobs: sampleJobs,
    jobApplications: [],
    grants: [],
    grantApplications: [],
    mentors: [],
    mentorshipRequests: [],
    articles: [],
    groups: [],
    joinedGroupIds: [],
    savedStartupIds: [],
    savedJobIds: [],
    savedArticleIds: [],
    cv: sampleCV,
    reports: [],
    notifications: [],
    settings: {
      activeRegion: 'Andijon viloyati',
      language: 'uz',
      minorSafetyStrictMode: true,
      requireForeignJobVerification: true,
    },
  } as AppState;

  const res = globalSearch(mockState, 'Andijon');
  assert.equal(res.startups.length, 1);
  assert.equal(res.jobs.length, 1);

  const recs = getPersonalizedRecommendations(sampleUser, sampleStartups, sampleJobs, []);
  assert.equal(recs.recommendedJobs[0].id, 'j-1');
});

test('storage service migrates v1 state to v2, recovers on corrupt JSON, and deduplicates recent searches', () => {
  const mem = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v),
    removeItem: (k) => mem.delete(k),
  };

  // Legacy v1 migration
  mem.set(
    LEGACY_STORAGE_KEY_V1,
    JSON.stringify({
      startups: sampleStartups,
      jobs: sampleJobs,
      cv: { fullName: 'Migrated User' },
    })
  );
  const migrated = loadAppState(INITIAL_SEED_STATE, mockStorage);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.cv.fullName, 'Migrated User');
  assert.equal(migrated.cv.templateId, 'classic');
  assert.ok(mem.get(STORAGE_KEY_V2));

  // Corrupt JSON recovery
  mem.set(STORAGE_KEY_V2, '{corrupt json');
  const recovered = loadAppState(INITIAL_SEED_STATE, mockStorage);
  assert.equal(recovered.startups.length, INITIAL_SEED_STATE.startups.length);

  // Recent searches dedup & cap
  let recent = pushRecentSearch(['Andijon', 'React'], 'react');
  assert.deepEqual(recent, ['react', 'Andijon']);
  recent = pushRecentSearch(recent, 'IoT');
  assert.equal(recent[0], 'IoT');
});

test('clampStr and Firestore ASCII status round-trip helpers work cleanly', () => {
  assert.equal(clampStr('  YoshlarHub  ', 6), 'Yoshla');
  assert.equal(clampStr(undefined, 10), '');

  const ascii = toAsciiStatus('Qo‘shimcha ma’lumot kerak');
  assert.equal(ascii, 'Qoshimcha malumot kerak');
  assert.equal(fromAsciiStatus(ascii), 'Qo‘shimcha ma’lumot kerak');
  assert.equal(fromAsciiStatus(toAsciiStatus('Ko‘rib chiqildi')), 'Ko‘rib chiqildi');
  assert.equal(fromAsciiStatus('Yuborildi'), 'Yuborildi');
});

