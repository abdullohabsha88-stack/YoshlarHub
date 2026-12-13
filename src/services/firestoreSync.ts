import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { ADMIN_EMAIL, OperationType, db, handleFirestoreError } from '../firebase';
import { clampStr, fromAsciiStatus, toAsciiStatus } from '../utils/logic';
import type {
  CVData,
  ClubArticle,
  ClubComment,
  CollaborationInquiry,
  CollaborationType,
  GrantApplication,
  GrantApplicationStatus,
  GrantOpportunity,
  JobApplication,
  JobVacancy,
  MentorshipRequest,
  ModerationStatus,
  NotificationItem,
  SafetyReport,
  Startup,
  UserProfile,
  UserRole,
} from '../types';

export interface CatalogOverrideDoc {
  id: string;
  targetType: 'startup' | 'job' | 'mentor';
  targetId: string;
  status?: ModerationStatus;
  verified?: boolean;
  approved?: boolean;
}

export interface CloudWorkspaceSnapshot {
  profile: UserProfile;
  theme?: 'light' | 'dark';
  activeRegion?: string;
  recentSearches: string[];
  savedStartupIds: string[];
  savedJobIds: string[];
  savedArticleIds: string[];
  joinedGroupIds: string[];
  cv?: CVData;
  notifications: NotificationItem[];
  startups: Startup[];
  jobs: JobVacancy[];
  collaborations: CollaborationInquiry[];
  jobApplications: JobApplication[];
  grants: GrantOpportunity[];
  grantApplications: GrantApplication[];
  mentorshipRequests: MentorshipRequest[];
  articles: ClubArticle[];
  commentsByArticle: Record<string, ClubComment[]>;
  reports: SafetyReport[];
  catalogOverrides: CatalogOverrideDoc[];
  users: UserProfile[];
}

export { clampStr, fromAsciiStatus, toAsciiStatus };

function formatTs(val: unknown): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (typeof val === 'string') return val.slice(0, 10);
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export async function fetchUserProfileDoc(uid: string): Promise<{
  profile: UserProfile;
  theme?: 'light' | 'dark';
  activeRegion?: string;
  recentSearches: string[];
  savedStartupIds: string[];
  savedJobIds: string[];
  savedArticleIds: string[];
  joinedGroupIds: string[];
  cv?: CVData;
} | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const isAdminEmail =
      typeof d.email === 'string' && d.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    const role = (d.role ?? (isAdminEmail ? 'admin' : 'youth')) as UserRole;
    const age = typeof d.age === 'number' ? d.age : 19;
    const isMinor = Boolean(d.isMinor) || age < 18 || role === 'minor';

    return {
      profile: {
        id: uid,
        name: String(d.name ?? 'Foydalanuvchi'),
        email: String(d.email ?? ''),
        role: isMinor ? 'minor' : role,
        age,
        isMinor,
        hidePrivateContacts: isMinor ? true : Boolean(d.hidePrivateContacts),
        region: String(d.region ?? 'Andijon viloyati'),
        district: String(d.district ?? ''),
        bio: String(d.bio ?? ''),
        skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
        interests: Array.isArray(d.interests) ? d.interests : [],
        blocked: Boolean(d.blocked),
        avatarUrl: typeof d.avatarUrl === 'string' ? d.avatarUrl : undefined,
      },
      theme: d.theme === 'dark' || d.theme === 'light' ? d.theme : undefined,
      activeRegion: typeof d.activeRegion === 'string' ? d.activeRegion : undefined,
      recentSearches: Array.isArray(d.recentSearches) ? d.recentSearches.map(String) : [],
      savedStartupIds: Array.isArray(d.savedStartupIds) ? d.savedStartupIds.map(String) : [],
      savedJobIds: Array.isArray(d.savedJobIds) ? d.savedJobIds.map(String) : [],
      savedArticleIds: Array.isArray(d.savedArticleIds) ? d.savedArticleIds.map(String) : [],
      joinedGroupIds: Array.isArray(d.joinedGroupIds) ? d.joinedGroupIds.map(String) : [],
      cv: d.cv && typeof d.cv === 'object' ? (d.cv as CVData) : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfileDoc(payload: {
  uid: string;
  name: string;
  email: string;
  age: number;
  region: string;
  district: string;
  role: UserRole;
  avatarUrl?: string;
  cv: CVData;
  theme: 'light' | 'dark';
}): Promise<UserProfile> {
  const isAdminEmail = payload.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const isMinor = payload.age < 18 || payload.role === 'minor';
  const safeRole: UserRole = isMinor
    ? 'minor'
    : payload.role === 'admin' && !isAdminEmail
    ? 'youth'
    : payload.role;

  const profile: UserProfile = {
    id: payload.uid,
    name: clampStr(payload.name, 120) || 'YoshlarHub Ishtirokchisi',
    email: clampStr(payload.email, 160),
    role: safeRole,
    age: Math.max(12, Math.min(80, Math.round(payload.age))),
    isMinor,
    hidePrivateContacts: true,
    region: clampStr(payload.region, 100) || 'Andijon viloyati',
    district: clampStr(payload.district, 100),
    bio: '',
    skills: [],
    interests: [],
    blocked: false,
    avatarUrl: payload.avatarUrl ? clampStr(payload.avatarUrl, 500) : undefined,
  };

  const docPayload: Record<string, unknown> = {
    uid: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    age: profile.age,
    isMinor: profile.isMinor,
    hidePrivateContacts: profile.hidePrivateContacts,
    region: profile.region,
    district: profile.district,
    bio: '',
    skills: [],
    interests: [],
    blocked: false,
    theme: payload.theme,
    activeRegion: profile.region,
    recentSearches: [],
    savedStartupIds: [],
    savedJobIds: [],
    savedArticleIds: [],
    joinedGroupIds: [],
    cv: { ...payload.cv, fullName: profile.name, region: profile.region },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (profile.avatarUrl) {
    docPayload.avatarUrl = profile.avatarUrl;
  }

  const userPath = `users/${payload.uid}`;
  try {
    await setDoc(doc(db, 'users', payload.uid), docPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  const notifId = generateDocId('notif');
  const notifPath = `users/${payload.uid}/notifications/${notifId}`;
  try {
    await setDoc(doc(db, 'users', payload.uid, 'notifications', notifId), {
      userId: payload.uid,
      title: 'YoshlarHub hisobingiz tayyor',
      description: isMinor
        ? '18 yoshgacha xavfsizlik rejimi avtomatik faollashtirildi.'
        : 'Startaplar, vakansiyalar, grantlar va CV Builder endi bulutda saqlanadi.',
      read: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, notifPath);
  }

  return profile;
}

export async function updateUserProfileFields(
  uid: string,
  patch: Record<string, unknown>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadCloudWorkspaceData(
  uid: string,
  isAdmin: boolean,
  isEmployer = false
): Promise<Omit<CloudWorkspaceSnapshot, 'profile' | 'theme' | 'activeRegion' | 'recentSearches' | 'savedStartupIds' | 'savedJobIds' | 'savedArticleIds' | 'joinedGroupIds' | 'cv'>> {
  const safeList = async <T>(
    colPath: string,
    qRef: ReturnType<typeof query>,
    mapper: (id: string, d: Record<string, unknown>) => T
  ): Promise<T[]> => {
    try {
      const snap = await getDocs(qRef);
      return snap.docs.map((docSnap) => mapper(docSnap.id, docSnap.data() as Record<string, unknown>));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colPath);
    }
  };

  const notifications = (
    await safeList(
      `users/${uid}/notifications`,
      query(
        collection(db, 'users', uid, 'notifications'),
        where('userId', '==', uid),
        limit(30)
      ),
      (id, d) => ({
        id,
        title: String(d.title ?? ''),
        description: String(d.description ?? ''),
        createdAt: formatTs(d.createdAt),
        read: Boolean(d.read),
      })
    )
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  let startups: Startup[] = [];
  if (isAdmin) {
    startups = await safeList(
      'startups',
      query(collection(db, 'startups'), limit(50)),
      mapStartupDoc
    );
  } else {
    const [approvedList, ownList] = await Promise.all([
      safeList(
        'startups',
        query(collection(db, 'startups'), where('status', '==', 'approved'), limit(50)),
        mapStartupDoc
      ),
      safeList(
        'startups',
        query(collection(db, 'startups'), where('authorUid', '==', uid), limit(25)),
        mapStartupDoc
      ),
    ]);
    const map = new Map<string, Startup>();
    [...approvedList, ...ownList].forEach((s) => map.set(s.id, s));
    startups = Array.from(map.values());
  }
  startups.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const jobs = await safeList(
    'jobs',
    query(collection(db, 'jobs'), where('isDemo', '==', false), limit(40)),
    (id, d) => ({
      id,
      title: String(d.title ?? ''),
      company: String(d.company ?? ''),
      companyAbout: String(d.companyAbout ?? ''),
      country: String(d.country ?? 'O‘zbekiston'),
      city: String(d.city ?? 'Andijon'),
      section: d.section as JobVacancy['section'],
      profession: String(d.profession ?? ''),
      workType: d.workType as JobVacancy['workType'],
      salaryRange: String(d.salaryRange ?? ''),
      experienceLevel: d.experienceLevel as JobVacancy['experienceLevel'],
      languageReq: String(d.languageReq ?? ''),
      requirements: Array.isArray(d.requirements) ? d.requirements.map(String) : [],
      responsibilities: Array.isArray(d.responsibilities) ? d.responsibilities.map(String) : [],
      conditions: Array.isArray(d.conditions) ? d.conditions.map(String) : [],
      employerContactInfo: String(d.employerContactInfo ?? ''),
      deadline: String(d.deadline ?? ''),
      status: (d.status ?? 'Faol') as JobVacancy['status'],
      verified: Boolean(d.verified),
      isDemo: Boolean(d.isDemo),
      employerUid: typeof d.employerUid === 'string' ? d.employerUid : undefined,
    })
  );

  const collaborations = await safeList(
    'collaborations',
    isAdmin
      ? query(collection(db, 'collaborations'), limit(50))
      : query(collection(db, 'collaborations'), where('senderUid', '==', uid), limit(50)),
    (id, d) => ({
      id,
      startupId: String(d.startupId ?? ''),
      startupName: String(d.startupName ?? ''),
      senderId: String(d.senderUid ?? ''),
      senderName: String(d.senderName ?? ''),
      inquiryType: d.inquiryType as CollaborationType,
      message: String(d.message ?? ''),
      createdAt: formatTs(d.createdAt),
      status: fromAsciiStatus(String(d.status ?? 'Yuborildi')) as CollaborationInquiry['status'],
    })
  );

  const mapJobApp = (id: string, d: Record<string, unknown>): JobApplication => ({
    id,
    jobId: String(d.jobId ?? ''),
    jobTitle: String(d.jobTitle ?? ''),
    company: String(d.company ?? ''),
    applicantId: String(d.applicantUid ?? ''),
    applicantName: String(d.applicantName ?? ''),
    coverNote: String(d.coverNote ?? ''),
    cvSnapshot: d.cvSnapshot as CVData,
    status: fromAsciiStatus(String(d.status ?? 'Yuborildi')) as JobApplication['status'],
    createdAt: formatTs(d.createdAt),
    employerUid: typeof d.employerUid === 'string' ? d.employerUid : undefined,
  });

  let jobApplications: JobApplication[] = [];
  if (isAdmin) {
    jobApplications = await safeList(
      'jobApplications',
      query(collection(db, 'jobApplications'), limit(50)),
      mapJobApp
    );
  } else if (isEmployer) {
    const [ownApps, employerApps] = await Promise.all([
      safeList(
        'jobApplications',
        query(collection(db, 'jobApplications'), where('applicantUid', '==', uid), limit(50)),
        mapJobApp
      ),
      safeList(
        'jobApplications',
        query(collection(db, 'jobApplications'), where('employerUid', '==', uid), limit(50)),
        mapJobApp
      ),
    ]);
    const appMap = new Map<string, JobApplication>();
    [...ownApps, ...employerApps].forEach((a) => appMap.set(a.id, a));
    jobApplications = Array.from(appMap.values());
  } else {
    jobApplications = await safeList(
      'jobApplications',
      query(collection(db, 'jobApplications'), where('applicantUid', '==', uid), limit(50)),
      mapJobApp
    );
  }

  const grants = await safeList(
    'grants',
    query(collection(db, 'grants'), where('isDemo', '==', false), limit(30)),
    (id, d) => ({
      id,
      title: String(d.title ?? ''),
      organization: String(d.organization ?? ''),
      category: d.category as GrantOpportunity['category'],
      shortDesc: String(d.shortDesc ?? ''),
      fullDesc: String(d.fullDesc ?? ''),
      deadline: String(d.deadline ?? ''),
      eligibility: String(d.eligibility ?? ''),
      requiredDocs: Array.isArray(d.requiredDocs) ? d.requiredDocs.map(String) : [],
      region: String(d.region ?? 'Andijon viloyati'),
      amountOrBenefit: String(d.amountOrBenefit ?? ''),
      officialSourceUrl: typeof d.officialSourceUrl === 'string' ? d.officialSourceUrl : undefined,
      isDemo: Boolean(d.isDemo),
    })
  );

  const grantApplications = await safeList(
    'grantApplications',
    isAdmin
      ? query(collection(db, 'grantApplications'), limit(50))
      : query(collection(db, 'grantApplications'), where('applicantUid', '==', uid), limit(50)),
    (id, d) => ({
      id,
      grantId: String(d.grantId ?? ''),
      grantTitle: String(d.grantTitle ?? ''),
      organization: String(d.organization ?? ''),
      applicantId: String(d.applicantUid ?? ''),
      fullName: String(d.fullName ?? ''),
      institution: String(d.institution ?? ''),
      contactInfo: String(d.contactInfo ?? ''),
      projectDescription: String(d.projectDescription ?? ''),
      docsConfirmed: Boolean(d.docsConfirmed),
      attachmentNote: String(d.attachmentNote ?? ''),
      status: fromAsciiStatus(String(d.status ?? 'Yuborildi')) as GrantApplicationStatus,
      createdAt: formatTs(d.createdAt),
    })
  );

  const mentorshipRequests = await safeList(
    'mentorshipRequests',
    isAdmin
      ? query(collection(db, 'mentorshipRequests'), limit(50))
      : query(collection(db, 'mentorshipRequests'), where('userUid', '==', uid), limit(50)),
    (id, d) => ({
      id,
      mentorId: String(d.mentorId ?? ''),
      mentorName: String(d.mentorName ?? ''),
      userId: String(d.userUid ?? ''),
      userName: String(d.userName ?? ''),
      topic: String(d.topic ?? ''),
      message: String(d.message ?? ''),
      status: String(d.status ?? 'Kutilmoqda') as MentorshipRequest['status'],
      createdAt: formatTs(d.createdAt),
    })
  );

  const articles = await safeList(
    'articles',
    query(collection(db, 'articles'), where('isDemo', '==', false), limit(40)),
    (id, d) => ({
      id,
      title: String(d.title ?? ''),
      summary: String(d.summary ?? ''),
      content: String(d.content ?? ''),
      category: d.category as ClubArticle['category'],
      contentType: d.contentType as ClubArticle['contentType'],
      authorId: String(d.authorUid ?? ''),
      authorName: String(d.authorName ?? ''),
      readMinutes: Number(d.readMinutes ?? 3),
      createdAt: formatTs(d.createdAt),
      comments: [],
      isDemo: Boolean(d.isDemo),
    })
  );

  const reports = await safeList(
    'reports',
    isAdmin
      ? query(collection(db, 'reports'), limit(50))
      : query(collection(db, 'reports'), where('reporterUid', '==', uid), limit(30)),
    (id, d) => ({
      id,
      targetType: d.targetType as SafetyReport['targetType'],
      targetId: String(d.targetId ?? ''),
      targetTitle: String(d.targetTitle ?? ''),
      reason: String(d.reason ?? ''),
      reporterName: String(d.reporterName ?? ''),
      status: fromAsciiStatus(String(d.status ?? 'Yangi')) as SafetyReport['status'],
      createdAt: formatTs(d.createdAt),
    })
  );

  const catalogOverrides = await safeList(
    'catalogOverrides',
    query(collection(db, 'catalogOverrides'), where('scope', '==', 'public'), limit(50)),
    (id, d) => ({
      id,
      targetType: d.targetType as CatalogOverrideDoc['targetType'],
      targetId: String(d.targetId ?? ''),
      status: d.status as ModerationStatus | undefined,
      verified: typeof d.verified === 'boolean' ? d.verified : undefined,
      approved: typeof d.approved === 'boolean' ? d.approved : undefined,
    })
  );

  let users: UserProfile[] = [];
  if (isAdmin) {
    users = await safeList(
      'users',
      query(collection(db, 'users'), limit(50)),
      (id, d) => {
        const age = typeof d.age === 'number' ? d.age : 19;
        const isMinor = Boolean(d.isMinor) || age < 18 || d.role === 'minor';
        return {
          id,
          name: String(d.name ?? ''),
          email: String(d.email ?? ''),
          role: (isMinor ? 'minor' : d.role ?? 'youth') as UserRole,
          age,
          isMinor,
          hidePrivateContacts: isMinor ? true : Boolean(d.hidePrivateContacts),
          region: String(d.region ?? ''),
          district: String(d.district ?? ''),
          bio: String(d.bio ?? ''),
          skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
          interests: Array.isArray(d.interests) ? d.interests : [],
          blocked: Boolean(d.blocked),
          avatarUrl: typeof d.avatarUrl === 'string' ? d.avatarUrl : undefined,
        };
      }
    );
  }

  return {
    notifications,
    startups,
    jobs,
    collaborations,
    jobApplications,
    grants,
    grantApplications,
    mentorshipRequests,
    articles,
    commentsByArticle: {},
    reports,
    catalogOverrides,
    users,
  };
}

function mapStartupDoc(id: string, d: Record<string, unknown>): Startup {
  return {
    id,
    name: String(d.name ?? ''),
    tagline: String(d.tagline ?? ''),
    description: String(d.description ?? ''),
    problem: String(d.problem ?? ''),
    solution: String(d.solution ?? ''),
    features: Array.isArray(d.features) ? d.features.map(String) : [],
    roadmap: String(d.roadmap ?? ''),
    category: d.category as Startup['category'],
    stage: d.stage as Startup['stage'],
    collaborationType: d.collaborationType as CollaborationType,
    fundingNeeded: typeof d.fundingNeeded === 'string' ? d.fundingNeeded : undefined,
    fundingUsage: typeof d.fundingUsage === 'string' ? d.fundingUsage : undefined,
    team: String(d.team ?? ''),
    mediaUrl: typeof d.mediaUrl === 'string' ? d.mediaUrl : undefined,
    authorId: String(d.authorUid ?? ''),
    authorName: String(d.authorName ?? ''),
    authorRole: String(d.authorRole ?? ''),
    region: String(d.region ?? 'Andijon viloyati'),
    views: Number(d.views ?? 0),
    trendingScore: Number(d.views ?? 0),
    status: (d.status ?? 'approved') as ModerationStatus,
    createdAt: formatTs(d.createdAt),
    isDemo: Boolean(d.isDemo),
  };
}

export async function createNotificationDoc(
  userId: string,
  title: string,
  description: string
): Promise<NotificationItem> {
  const id = generateDocId('notif');
  const path = `users/${userId}/notifications/${id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'notifications', id), {
      userId,
      title: clampStr(title, 160),
      description: clampStr(description, 600),
      read: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    id,
    title,
    description,
    createdAt: new Date().toISOString().slice(0, 10),
    read: false,
  };
}

export async function markNotificationReadDoc(userId: string, notifId: string): Promise<void> {
  const path = `users/${userId}/notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'notifications', notifId), {
      read: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsReadDoc(
  userId: string,
  unreadIds: string[]
): Promise<void> {
  if (unreadIds.length === 0) return;
  const path = `users/${userId}/notifications`;
  try {
    const batch = writeBatch(db);
    unreadIds.slice(0, 30).forEach((id) => {
      batch.update(doc(db, 'users', userId, 'notifications', id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createStartupDoc(
  uid: string,
  payload: Omit<Startup, 'id' | 'views' | 'status' | 'createdAt' | 'isDemo' | 'authorId'>
): Promise<Startup> {
  const id = generateDocId('st');
  const path = `startups/${id}`;
  const features = (payload.features ?? []).map((f) => clampStr(f, 160)).filter(Boolean).slice(0, 15);
  const body: Record<string, unknown> = {
    authorUid: uid,
    authorName: clampStr(payload.authorName, 120) || 'Yosh Muallif',
    authorRole: clampStr(payload.authorRole, 120) || 'Loyiha asoschisi',
    name: clampStr(payload.name, 140),
    tagline: clampStr(payload.tagline, 240),
    description: clampStr(payload.description, 3000),
    problem: clampStr(payload.problem, 1500),
    solution: clampStr(payload.solution, 1500),
    features,
    roadmap: clampStr(payload.roadmap, 1500),
    category: clampStr(payload.category, 80),
    stage: clampStr(payload.stage, 80),
    collaborationType: clampStr(payload.collaborationType, 120),
    team: clampStr(payload.team, 400) || '1–2 kishilik jamoa',
    region: clampStr(payload.region, 100) || 'Andijon viloyati',
    views: 0,
    status: 'approved',
    isDemo: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.fundingNeeded) body.fundingNeeded = clampStr(payload.fundingNeeded, 120);
  if (payload.fundingUsage) body.fundingUsage = clampStr(payload.fundingUsage, 400);
  if (payload.mediaUrl) body.mediaUrl = clampStr(payload.mediaUrl, 500);

  try {
    await setDoc(doc(db, 'startups', id), body);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...payload,
    id,
    authorId: uid,
    features,
    views: 0,
    trendingScore: 0,
    status: 'approved',
    createdAt: new Date().toISOString().slice(0, 10),
    isDemo: false,
  };
}

export async function incrementStartupViewDoc(startupId: string): Promise<void> {
  const path = `startups/${startupId}`;
  try {
    await updateDoc(doc(db, 'startups', startupId), {
      views: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking for demo catalog IDs that only exist in seed data
  }
}

export async function createCollaborationDoc(
  uid: string,
  payload: Omit<CollaborationInquiry, 'id' | 'senderId' | 'createdAt' | 'status'>
): Promise<CollaborationInquiry> {
  const id = generateDocId('col');
  const path = `collaborations/${id}`;
  try {
    await setDoc(doc(db, 'collaborations', id), {
      startupId: clampStr(payload.startupId, 128),
      startupName: clampStr(payload.startupName, 160),
      senderUid: uid,
      senderName: clampStr(payload.senderName, 120),
      inquiryType: clampStr(payload.inquiryType, 120),
      message: clampStr(payload.message, 1500),
      status: 'Yuborildi',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    senderId: uid,
    status: 'Yuborildi',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function createJobVacancyDoc(
  uid: string,
  payload: Omit<JobVacancy, 'id' | 'isDemo' | 'verified' | 'status' | 'employerUid'>
): Promise<JobVacancy> {
  const id = generateDocId('job');
  const path = `jobs/${id}`;
  const requirements = payload.requirements.map((r) => clampStr(r, 160)).filter(Boolean).slice(0, 15);
  const responsibilities = payload.responsibilities.map((r) => clampStr(r, 160)).filter(Boolean).slice(0, 15);
  const conditions = payload.conditions.map((r) => clampStr(r, 160)).filter(Boolean).slice(0, 15);

  try {
    await setDoc(doc(db, 'jobs', id), {
      employerUid: uid,
      title: clampStr(payload.title, 160),
      company: clampStr(payload.company, 160),
      companyAbout: clampStr(payload.companyAbout, 1000),
      country: clampStr(payload.country, 80) || 'O‘zbekiston',
      city: clampStr(payload.city, 80) || 'Andijon',
      section: clampStr(payload.section, 80),
      profession: clampStr(payload.profession, 80),
      workType: clampStr(payload.workType, 60),
      salaryRange: clampStr(payload.salaryRange, 120),
      experienceLevel: clampStr(payload.experienceLevel, 60),
      languageReq: clampStr(payload.languageReq, 120),
      requirements,
      responsibilities,
      conditions,
      employerContactInfo: clampStr(payload.employerContactInfo, 160),
      deadline: clampStr(payload.deadline, 40),
      status: 'Faol',
      verified: true,
      isDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...payload,
    id,
    employerUid: uid,
    requirements,
    responsibilities,
    conditions,
    status: 'Faol',
    verified: true,
    isDemo: false,
  };
}

export async function createJobApplicationDoc(
  uid: string,
  payload: Omit<JobApplication, 'id' | 'applicantId' | 'createdAt' | 'status'>
): Promise<JobApplication> {
  const id = generateDocId('japp');
  const path = `jobApplications/${id}`;
  const docBody: Record<string, unknown> = {
    jobId: clampStr(payload.jobId, 128),
    jobTitle: clampStr(payload.jobTitle, 160),
    company: clampStr(payload.company, 160),
    applicantUid: uid,
    applicantName: clampStr(payload.applicantName, 120),
    coverNote: clampStr(payload.coverNote, 2000),
    cvSnapshot: payload.cvSnapshot,
    status: 'Yuborildi',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.employerUid) {
    docBody.employerUid = clampStr(payload.employerUid, 128);
  }
  try {
    await setDoc(doc(db, 'jobApplications', id), docBody);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    applicantId: uid,
    status: 'Yuborildi',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function createGrantDoc(
  uid: string,
  payload: Omit<GrantOpportunity, 'id' | 'isDemo'>
): Promise<GrantOpportunity> {
  const id = generateDocId('gr');
  const path = `grants/${id}`;
  const body: Record<string, unknown> = {
    title: clampStr(payload.title, 180),
    organization: clampStr(payload.organization, 160),
    category: clampStr(payload.category, 80),
    shortDesc: clampStr(payload.shortDesc, 500),
    fullDesc: clampStr(payload.fullDesc, 3000),
    deadline: clampStr(payload.deadline, 40),
    eligibility: clampStr(payload.eligibility, 400),
    requiredDocs: payload.requiredDocs.map((d) => clampStr(d, 160)).slice(0, 15),
    region: clampStr(payload.region, 100),
    amountOrBenefit: clampStr(payload.amountOrBenefit, 200),
    isDemo: false,
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.officialSourceUrl) {
    body.officialSourceUrl = clampStr(payload.officialSourceUrl, 500);
  }
  try {
    await setDoc(doc(db, 'grants', id), body);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return { ...payload, id, isDemo: false };
}

export async function createGrantApplicationDoc(
  uid: string,
  payload: Omit<GrantApplication, 'id' | 'applicantId' | 'status' | 'createdAt'>
): Promise<GrantApplication> {
  const id = generateDocId('ga');
  const path = `grantApplications/${id}`;
  try {
    await setDoc(doc(db, 'grantApplications', id), {
      grantId: clampStr(payload.grantId, 128),
      grantTitle: clampStr(payload.grantTitle, 180),
      organization: clampStr(payload.organization, 160),
      applicantUid: uid,
      fullName: clampStr(payload.fullName, 120),
      institution: clampStr(payload.institution, 160),
      contactInfo: clampStr(payload.contactInfo, 160),
      projectDescription: clampStr(payload.projectDescription, 3000),
      docsConfirmed: Boolean(payload.docsConfirmed),
      attachmentNote: clampStr(payload.attachmentNote, 400),
      status: 'Yuborildi',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    applicantId: uid,
    status: 'Yuborildi',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function createMentorshipRequestDoc(
  uid: string,
  payload: Omit<MentorshipRequest, 'id' | 'userId' | 'status' | 'createdAt'>
): Promise<MentorshipRequest> {
  const id = generateDocId('mr');
  const path = `mentorshipRequests/${id}`;
  try {
    await setDoc(doc(db, 'mentorshipRequests', id), {
      mentorId: clampStr(payload.mentorId, 128),
      mentorName: clampStr(payload.mentorName, 120),
      userUid: uid,
      userName: clampStr(payload.userName, 120),
      topic: clampStr(payload.topic, 180),
      message: clampStr(payload.message, 1500),
      status: 'Kutilmoqda',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    userId: uid,
    status: 'Kutilmoqda',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function createArticleDoc(
  uid: string,
  authorName: string,
  payload: Omit<ClubArticle, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'comments' | 'isDemo'>
): Promise<ClubArticle> {
  const id = generateDocId('art');
  const path = `articles/${id}`;
  try {
    await setDoc(doc(db, 'articles', id), {
      title: clampStr(payload.title, 180),
      summary: clampStr(payload.summary, 400),
      content: clampStr(payload.content, 8000),
      category: clampStr(payload.category, 80),
      contentType: clampStr(payload.contentType, 80),
      authorUid: uid,
      authorName: clampStr(authorName, 120),
      readMinutes: Math.max(1, Math.min(120, Math.round(payload.readMinutes))),
      isDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    authorId: uid,
    authorName,
    createdAt: new Date().toISOString().slice(0, 10),
    comments: [],
    isDemo: false,
  };
}

export async function fetchArticleCommentsDoc(articleId: string): Promise<ClubComment[]> {
  const path = `articles/${articleId}/comments`;
  try {
    const snap = await getDocs(
      query(
        collection(db, 'articles', articleId, 'comments'),
        where('articleId', '==', articleId),
        limit(30)
      )
    );
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        authorName: String(d.authorName ?? ''),
        text: String(d.text ?? ''),
        createdAt: formatTs(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createArticleCommentDoc(
  articleId: string,
  uid: string,
  authorName: string,
  text: string
): Promise<ClubComment> {
  const id = generateDocId('cmt');
  const path = `articles/${articleId}/comments/${id}`;
  try {
    await setDoc(doc(db, 'articles', articleId, 'comments', id), {
      articleId,
      authorUid: uid,
      authorName: clampStr(authorName, 120),
      text: clampStr(text, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    id,
    authorName,
    text,
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function createReportDoc(
  uid: string,
  reporterName: string,
  payload: Omit<SafetyReport, 'id' | 'status' | 'createdAt' | 'reporterName'>
): Promise<SafetyReport> {
  const id = generateDocId('rep');
  const path = `reports/${id}`;
  try {
    await setDoc(doc(db, 'reports', id), {
      targetType: payload.targetType,
      targetId: clampStr(payload.targetId, 128),
      targetTitle: clampStr(payload.targetTitle, 180),
      reason: clampStr(payload.reason, 1000),
      reporterUid: uid,
      reporterName: clampStr(reporterName, 120),
      status: 'Yangi',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ...payload,
    id,
    reporterName,
    status: 'Yangi',
    createdAt: new Date().toISOString().slice(0, 10),
  };
}

export async function adminUpdateStartupStatus(
  startupId: string,
  status: ModerationStatus,
  adminUid: string,
  isCloudDoc: boolean
): Promise<void> {
  if (isCloudDoc) {
    const path = `startups/${startupId}`;
    try {
      await updateDoc(doc(db, 'startups', startupId), {
        status,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
  const overrideId = `startup_${startupId}`;
  const path = `catalogOverrides/${overrideId}`;
  try {
    await setDoc(doc(db, 'catalogOverrides', overrideId), {
      targetType: 'startup',
      targetId: startupId,
      status,
      scope: 'public',
      updatedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSetCatalogOverride(
  targetType: 'job' | 'mentor',
  targetId: string,
  patch: { verified?: boolean; approved?: boolean },
  adminUid: string
): Promise<void> {
  const overrideId = `${targetType}_${targetId}`;
  const path = `catalogOverrides/${overrideId}`;
  try {
    await setDoc(doc(db, 'catalogOverrides', overrideId), {
      targetType,
      targetId,
      ...patch,
      scope: 'public',
      updatedByUid: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminUpdateCollectionStatus(
  col: 'grantApplications' | 'reports' | 'jobApplications',
  docId: string,
  status: string
): Promise<void> {
  const path = `${col}/${docId}`;
  try {
    await updateDoc(doc(db, col, docId), {
      status: toAsciiStatus(status),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
