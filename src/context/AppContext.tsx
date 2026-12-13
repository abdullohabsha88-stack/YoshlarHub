import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import { INITIAL_SEED_STATE } from '../data/seedData';
import {
  adminSetCatalogOverride,
  adminUpdateCollectionStatus,
  adminUpdateStartupStatus,
  createArticleCommentDoc,
  createArticleDoc,
  createCollaborationDoc,
  createGrantApplicationDoc,
  createGrantDoc,
  createJobApplicationDoc,
  createJobVacancyDoc,
  createMentorshipRequestDoc,
  createNotificationDoc,
  createReportDoc,
  createStartupDoc,
  createUserProfileDoc,
  fetchArticleCommentsDoc,
  fetchUserProfileDoc,
  incrementStartupViewDoc,
  loadCloudWorkspaceData,
  markAllNotificationsReadDoc,
  markNotificationReadDoc,
  updateUserProfileFields,
} from '../services/firestoreSync';
import { createDefaultStartupDraft, pushRecentSearch } from '../services/storage';
import type {
  AppSettings,
  AppState,
  ClubArticle,
  CollaborationType,
  CVData,
  GrantApplication,
  GrantApplicationStatus,
  GrantOpportunity,
  JobApplication,
  JobVacancy,
  ModerationStatus,
  PageRoute,
  SafetyReport,
  Startup,
  StartupDraft,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types';

const PREFS_KEY = 'yoshlarhub_client_prefs_v2';

function loadClientPrefs(): { theme: ThemeMode; startupDraft: StartupDraft | null } {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { theme: 'light', startupDraft: null };
    const parsed = JSON.parse(raw) as { theme?: ThemeMode; startupDraft?: StartupDraft | null };
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      startupDraft: parsed.startupDraft ?? null,
    };
  } catch {
    return { theme: 'light', startupDraft: null };
  }
}

function saveClientPrefs(theme: ThemeMode, startupDraft: StartupDraft | null) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, startupDraft }));
  } catch {
    // Ignore storage quota errors
  }
}

function createUnauthenticatedState(theme: ThemeMode, startupDraft: StartupDraft | null): AppState {
  return {
    ...INITIAL_SEED_STATE,
    theme,
    startupDraft,
    currentUser: null,
    users: [],
    collaborations: [],
    jobApplications: [],
    grantApplications: [],
    mentorshipRequests: [],
    reports: [],
    notifications: [],
    savedStartupIds: [],
    savedJobIds: [],
    savedArticleIds: [],
    joinedGroupIds: [],
    recentSearches: [],
  };
}

interface AppContextValue {
  state: AppState;
  theme: ThemeMode;
  route: PageRoute;
  selectedId: string | null;
  searchQuery: string;
  authModalMode: 'login' | 'register' | null;
  commandPaletteOpen: boolean;
  toastMessage: string | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  pendingRole: UserRole;
  workspaceLoading: boolean;
  needsOnboarding: boolean;
  firebaseUser: FirebaseUser | null;
  isAdminUser: boolean;
  navigate: (route: PageRoute, itemId?: string | null) => void;
  toggleTheme: () => void;
  setSearchQuery: (q: string) => void;
  recordSearch: (q: string) => void;
  clearRecentSearches: () => void;
  openAuthModal: (mode: 'login' | 'register' | null) => void;
  setPendingRole: (role: UserRole) => void;
  clearAuthError: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  signInWithGoogle: (chosenRole?: UserRole) => Promise<{ ok: boolean; error?: string }>;
  completeOnboarding: (payload: {
    name: string;
    age: number;
    region: string;
    district: string;
    role: UserRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  switchRole: (nextRole: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateCurrentUser: (patch: Partial<UserProfile>) => void;
  addStartup: (startup: Omit<Startup, 'id' | 'views' | 'status' | 'createdAt' | 'isDemo' | 'authorId'>) => void;
  saveStartupDraft: (draft: StartupDraft | null) => void;
  submitCollaboration: (startupId: string, inquiryType: CollaborationType, message: string) => { ok: boolean; error?: string };
  toggleSaveStartup: (startupId: string) => void;
  incrementStartupView: (startupId: string) => void;
  updateCV: (cv: CVData, silent?: boolean) => void;
  addJobVacancy: (payload: Omit<JobVacancy, 'id' | 'isDemo' | 'verified' | 'status' | 'employerUid'>) => Promise<{ ok: boolean; error?: string }>;
  applyToJob: (jobId: string, coverNote: string) => { ok: boolean; error?: string };
  updateJobApplicationStatus: (appId: string, status: JobApplication['status']) => void;
  toggleSaveJob: (jobId: string) => void;
  applyToGrant: (payload: Omit<GrantApplication, 'id' | 'applicantId' | 'status' | 'createdAt'>) => { ok: boolean; error?: string };
  requestMentorship: (mentorId: string, topic: string, message: string) => { ok: boolean; error?: string };
  addArticle: (payload: Omit<ClubArticle, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'comments' | 'isDemo'>) => void;
  addComment: (articleId: string, text: string) => void;
  loadArticleComments: (articleId: string) => void;
  toggleSaveArticle: (articleId: string) => void;
  toggleJoinGroup: (groupId: string) => void;
  submitReport: (payload: Omit<SafetyReport, 'id' | 'status' | 'createdAt' | 'reporterName'>) => void;
  markNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  moderateStartup: (startupId: string, status: ModerationStatus) => void;
  toggleJobVerification: (jobId: string) => void;
  addGrant: (grant: Omit<GrantOpportunity, 'id' | 'isDemo'>) => void;
  updateGrantApplicationStatus: (appId: string, status: GrantApplicationStatus) => void;
  toggleMentorApproval: (mentorId: string) => void;
  toggleUserBlock: (userId: string) => void;
  resolveReport: (reportId: string, status: SafetyReport['status']) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialPrefs = loadClientPrefs();
  const [state, setState] = useState<AppState>(() =>
    createUnauthenticatedState(initialPrefs.theme, initialPrefs.startupDraft)
  );
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingRole, setPendingRoleState] = useState<UserRole>('youth');
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  const pendingRoleRef = useRef<UserRole>('youth');
  const explicitSignInRoleRef = useRef<UserRole | null>(null);
  const cvDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedCommentsRef = useRef<Set<string>>(new Set());

  const setPendingRole = (role: UserRole) => {
    pendingRoleRef.current = role;
    setPendingRoleState(role);
  };

  const clearAuthError = () => setAuthError(null);

  const theme: ThemeMode = state.theme === 'dark' ? 'dark' : 'light';
  const isAdminUser =
    Boolean(state.currentUser?.role === 'admin') ||
    Boolean(firebaseUser?.email && firebaseUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());

  useEffect(() => {
    saveClientPrefs(theme, state.startupDraft ?? null);
  }, [theme, state.startupDraft]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (!state.currentUser || needsOnboarding) return;
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.currentUser, needsOnboarding]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const hydrateFromCloud = async (fbUser: FirebaseUser, explicitRole?: UserRole | null) => {
    setWorkspaceLoading(true);
    setAuthError(null);
    try {
      const userDoc = await fetchUserProfileDoc(fbUser.uid);
      if (!userDoc) {
        setNeedsOnboarding(true);
        return;
      }

      const adminFlag =
        userDoc.profile.role === 'admin' ||
        (fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && Boolean(fbUser.emailVerified));

      // Apply role selected at login screen for returning non-minor accounts
      let activeProfile = userDoc.profile;
      const requestedRole = explicitRole ?? null;
      if (
        requestedRole &&
        requestedRole !== 'admin' &&
        !activeProfile.isMinor &&
        activeProfile.age >= 18 &&
        requestedRole !== activeProfile.role
      ) {
        const nextRole: UserRole = requestedRole === 'minor' ? 'minor' : requestedRole;
        activeProfile = {
          ...activeProfile,
          role: nextRole,
          isMinor: nextRole === 'minor',
          hidePrivateContacts: nextRole === 'minor' ? true : activeProfile.hidePrivateContacts,
        };
        await updateUserProfileFields(fbUser.uid, {
          role: nextRole,
          isMinor: nextRole === 'minor',
          hidePrivateContacts: activeProfile.hidePrivateContacts,
        });
      }

      const isEmployer = activeProfile.role === 'employer' || adminFlag;
      const cloud = await loadCloudWorkspaceData(fbUser.uid, adminFlag, isEmployer);

      const overrideMap = new Map(
        cloud.catalogOverrides.map((o) => [`${o.targetType}_${o.targetId}`, o])
      );

      const mergedDemoStartups = INITIAL_SEED_STATE.startups.map((st) => {
        const ov = overrideMap.get(`startup_${st.id}`);
        return ov?.status ? { ...st, status: ov.status } : st;
      });
      const mergedStartups = [...cloud.startups, ...mergedDemoStartups];

      const mergedDemoJobs = INITIAL_SEED_STATE.jobs.map((job) => {
        const ov = overrideMap.get(`job_${job.id}`);
        return typeof ov?.verified === 'boolean' ? { ...job, verified: ov.verified } : job;
      });
      const mergedJobs = [...cloud.jobs, ...mergedDemoJobs];

      const mergedMentors = INITIAL_SEED_STATE.mentors.map((mentor) => {
        const ov = overrideMap.get(`mentor_${mentor.id}`);
        return typeof ov?.approved === 'boolean' ? { ...mentor, approved: ov.approved } : mentor;
      });

      const mergedGrants = [...cloud.grants, ...INITIAL_SEED_STATE.grants];
      const mergedArticles = [...cloud.articles, ...INITIAL_SEED_STATE.articles];

      setState((prev) => ({
        ...INITIAL_SEED_STATE,
        theme: userDoc.theme ?? prev.theme ?? 'light',
        startupDraft: prev.startupDraft ?? createDefaultStartupDraft(activeProfile.name, activeProfile.region),
        currentUser: activeProfile,
        users: adminFlag && cloud.users.length > 0 ? cloud.users : [activeProfile],
        startups: mergedStartups,
        collaborations: cloud.collaborations,
        jobs: mergedJobs,
        jobApplications: cloud.jobApplications,
        grants: mergedGrants,
        grantApplications: cloud.grantApplications,
        mentors: mergedMentors,
        mentorshipRequests: cloud.mentorshipRequests,
        articles: mergedArticles,
        groups: INITIAL_SEED_STATE.groups,
        reports: cloud.reports,
        notifications: cloud.notifications,
        savedStartupIds: userDoc.savedStartupIds,
        savedJobIds: userDoc.savedJobIds,
        savedArticleIds: userDoc.savedArticleIds,
        joinedGroupIds: userDoc.joinedGroupIds,
        recentSearches: userDoc.recentSearches,
        cv: userDoc.cv ?? {
          ...INITIAL_SEED_STATE.cv,
          fullName: activeProfile.name,
          region: activeProfile.region,
        },
        settings: {
          ...INITIAL_SEED_STATE.settings,
          activeRegion: userDoc.activeRegion ?? activeProfile.region,
        },
      }));

      setNeedsOnboarding(false);
      setAuthModalMode(null);
      setRoute((curr) => (curr === 'home' ? 'workspace' : curr));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isPermission = msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient');
      const friendly = isPermission
        ? 'Bulut xavfsizlik qoidalariga ruxsat tekshirilmadi. Hisobdan chiqib qayta urinib ko‘ring.'
        : 'Bulutli ma’lumotlarni yuklashda vaqtinchalik xatolik yuz berdi. Qayta urinib ko‘ring.';
      setAuthError(friendly);
      setToastMessage(friendly);
      setAuthModalMode('login');
    } finally {
      setWorkspaceLoading(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        loadedCommentsRef.current.clear();
        explicitSignInRoleRef.current = null;
        setNeedsOnboarding(false);
        setWorkspaceLoading(false);
        setState((prev) => createUnauthenticatedState(prev.theme ?? 'light', prev.startupDraft ?? null));
        setRoute('home');
        setSelectedId(null);
        setCommandPaletteOpen(false);
        setAuthReady(true);
        return;
      }

      setAuthReady(true);
      const explicitRole = explicitSignInRoleRef.current;
      explicitSignInRoleRef.current = null;
      await hydrateFromCloud(fbUser, explicitRole);
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  const navigate = (nextRoute: PageRoute, itemId: string | null = null) => {
    if (!state.currentUser || needsOnboarding) {
      if (nextRoute !== 'home') {
        setAuthModalMode('login');
      }
      setRoute('home');
      setSelectedId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (nextRoute === 'home') {
      setRoute('workspace');
      setSelectedId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (nextRoute === 'admin' && !isAdminUser) {
      showToast('Admin markazi faqat tasdiqlangan moderatorlar uchun.');
      setRoute('workspace');
      setSelectedId(null);
      return;
    }
    setRoute(nextRoute);
    setSelectedId(itemId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setState((prev) => ({ ...prev, theme: nextTheme }));
    if (firebaseUser && state.currentUser) {
      void updateUserProfileFields(firebaseUser.uid, { theme: nextTheme });
    }
  };

  const recordSearch = (q: string) => {
    if (q.trim().length < 2) return;
    const next = pushRecentSearch(state.recentSearches, q);
    setState((prev) => ({ ...prev, recentSearches: next }));
    if (firebaseUser && state.currentUser) {
      void updateUserProfileFields(firebaseUser.uid, { recentSearches: next });
    }
  };

  const clearRecentSearches = () => {
    setState((prev) => ({ ...prev, recentSearches: [] }));
    if (firebaseUser && state.currentUser) {
      void updateUserProfileFields(firebaseUser.uid, { recentSearches: [] });
    }
  };

  const signInWithGoogle = async (chosenRole?: UserRole): Promise<{ ok: boolean; error?: string }> => {
    const selectedRole = chosenRole ?? pendingRoleRef.current ?? 'youth';
    setPendingRole(selectedRole);
    explicitSignInRoleRef.current = selectedRole;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalMode(null);
      showToast('Google hisobingiz tasdiqlandi.');
      return { ok: true };
    } catch (err) {
      explicitSignInRoleRef.current = null;
      const code = (err as { code?: string })?.code ?? '';
      let msg = 'Google orqali kirishda xatolik yuz berdi. Qayta urinib ko‘ring.';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        msg = 'Kirish oynasi yopildi. Davom etish uchun Google hisobingizni tanlang.';
      } else if (code === 'auth/popup-blocked') {
        msg = 'Brauzer qalqib chiquvchi oynani blokladi. Manzil satridan pop-up ruxsatini yoqing.';
      } else if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        msg = `Ushbu domen (${host}) Firebase autentifikatsiyasida ruxsat etilmagan. Firebase Console > Authorized domains ro‘yxatiga qo‘shing.`;
      } else if (code === 'auth/operation-not-supported-in-this-environment') {
        msg = 'Bu oyna muhitida Google pop-up cheklangan. Ilovani yangi tabda ochib kiring.';
      } else if (code === 'auth/network-request-failed') {
        msg = 'Internet aloqasi uzildi. Tarmoqni tekshirib qayta urinib ko‘ring.';
      }
      setAuthError(msg);
      return { ok: false, error: msg };
    } finally {
      setAuthBusy(false);
    }
  };

  const completeOnboarding = async (payload: {
    name: string;
    age: number;
    region: string;
    district: string;
    role: UserRole;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser) return { ok: false, error: 'Avval Google orqali kiring.' };
    if (payload.name.trim().length < 2) {
      return { ok: false, error: 'Ismingizni to‘liq kiriting.' };
    }
    if (Number.isNaN(payload.age) || payload.age < 12 || payload.age > 80) {
      return { ok: false, error: 'Yosh 12 dan 80 gacha bo‘lishi kerak.' };
    }

    setAuthBusy(true);
    try {
      await createUserProfileDoc({
        uid: firebaseUser.uid,
        name: payload.name.trim(),
        email: firebaseUser.email ?? `${firebaseUser.uid}@yoshlarhub.uz`,
        age: payload.age,
        region: payload.region,
        district: payload.district.trim(),
        role: payload.role,
        avatarUrl: firebaseUser.photoURL ?? undefined,
        cv: INITIAL_SEED_STATE.cv,
        theme,
      });
      await hydrateFromCloud(firebaseUser, payload.role);
      showToast('Hisobingiz muvaffaqiyatli sozlandi!');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Profilni bulutga saqlashda xatolik yuz berdi.' };
    } finally {
      setAuthBusy(false);
    }
  };

  const switchRole = async (nextRole: UserRole) => {
    if (!firebaseUser || !state.currentUser) return;
    if (state.currentUser.isMinor || state.currentUser.age < 18) {
      showToast('18 yoshgacha foydalanuvchilar himoyalangan o‘quvchi rejimida bo‘ladi.');
      return;
    }
    if (nextRole === 'admin' && !isAdminUser) return;
    const isMinor = nextRole === 'minor';
    const updated: UserProfile = {
      ...state.currentUser,
      role: nextRole,
      isMinor,
      hidePrivateContacts: isMinor ? true : state.currentUser.hidePrivateContacts,
    };
    setState((prev) => ({
      ...prev,
      currentUser: updated,
      users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
    }));
    setPendingRole(nextRole);
    try {
      await updateUserProfileFields(firebaseUser.uid, {
        role: nextRole,
        isMinor,
        hidePrivateContacts: updated.hidePrivateContacts,
      });
      if (nextRole === 'employer') {
        await hydrateFromCloud(firebaseUser);
      }
      showToast('Ish maydoni roli almashtirildi.');
    } catch {
      showToast('Rolni bulutga saqlashda xatolik yuz berdi.');
    }
  };

  const logout = async () => {
    await signOut(auth);
    setAuthModalMode(null);
    setAuthError(null);
    setCommandPaletteOpen(false);
    setRoute('home');
    setSelectedId(null);
    showToast('Hisobdan xavfsiz chiqildi.');
  };

  const updateCurrentUser = (patch: Partial<UserProfile>) => {
    if (!state.currentUser || !firebaseUser) return;
    const nextAge = typeof patch.age === 'number' ? patch.age : state.currentUser.age;
    const isMinor = nextAge < 18 || state.currentUser.role === 'minor';
    const safePatch: Partial<UserProfile> = {
      ...patch,
      isMinor,
      hidePrivateContacts: isMinor ? true : patch.hidePrivateContacts ?? state.currentUser.hidePrivateContacts,
    };

    const updated = { ...state.currentUser, ...safePatch };
    setState((prev) => ({
      ...prev,
      currentUser: updated,
      users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
    }));

    const firestorePatch: Record<string, unknown> = {};
    if (safePatch.name !== undefined) firestorePatch.name = safePatch.name;
    if (safePatch.region !== undefined) firestorePatch.region = safePatch.region;
    if (safePatch.district !== undefined) firestorePatch.district = safePatch.district;
    if (safePatch.bio !== undefined) firestorePatch.bio = safePatch.bio;
    if (safePatch.skills !== undefined) firestorePatch.skills = safePatch.skills.slice(0, 30);
    if (safePatch.interests !== undefined) firestorePatch.interests = safePatch.interests.slice(0, 15);
    if (safePatch.hidePrivateContacts !== undefined) {
      firestorePatch.hidePrivateContacts = safePatch.hidePrivateContacts;
    }

    if (Object.keys(firestorePatch).length > 0) {
      void updateUserProfileFields(firebaseUser.uid, firestorePatch);
    }
    showToast('Profil ma’lumotlari bulutda saqlandi.');
  };

  const addStartup = (payload: Omit<Startup, 'id' | 'views' | 'status' | 'createdAt' | 'isDemo' | 'authorId'>) => {
    if (!firebaseUser || !state.currentUser) return;
    void (async () => {
      const created = await createStartupDoc(firebaseUser.uid, payload);
      const notif = await createNotificationDoc(
        firebaseUser.uid,
        'Yangi startap joylashtirildi',
        `"${created.name}" startaplar bozoriga qo‘shildi.`
      );
      setState((prev) => ({
        ...prev,
        startupDraft: null,
        startups: [created, ...prev.startups],
        notifications: [notif, ...prev.notifications],
      }));
      showToast(`"${created.name}" bulutga joylashtirildi!`);
    })();
  };

  const saveStartupDraft = (draft: StartupDraft | null) => {
    setState((prev) => ({
      ...prev,
      startupDraft: draft
        ? {
            ...draft,
            updatedAt: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
          }
        : null,
    }));
  };

  const submitCollaboration = (startupId: string, inquiryType: CollaborationType, message: string) => {
    if (!state.currentUser || !firebaseUser) {
      return { ok: false, error: 'So‘rov yuborish uchun avval tizimga kiring.' };
    }
    if (
      (state.currentUser.isMinor || state.currentUser.age < 18) &&
      (inquiryType === 'Investor qidiryapman' || inquiryType === 'Loyihamni sotish imkoniyatini ko‘rib chiqmoqchiman')
    ) {
      return {
        ok: false,
        error:
          'Xavfsizlik qoidasi: Voyaga yetmaganlar (18 yoshdan kichik) moliyaviy yoki investitsiya bitimlari bo‘yicha so‘rov yubora olmaydi.',
      };
    }
    const target = state.startups.find((s) => s.id === startupId);
    if (!target) return { ok: false, error: 'Startap topilmadi.' };

    const uid = firebaseUser.uid;
    const senderName = state.currentUser.name;
    void (async () => {
      const created = await createCollaborationDoc(uid, {
        startupId,
        startupName: target.name,
        senderName,
        inquiryType,
        message,
      });
      const notif = await createNotificationDoc(
        uid,
        'Hamkorlik so‘rovi yuborildi',
        `"${target.name}" loyihasi bo‘yicha murojaatingiz saqlandi.`
      );
      setState((prev) => ({
        ...prev,
        collaborations: [created, ...prev.collaborations],
        notifications: [notif, ...prev.notifications],
      }));
    })();

    showToast('Hamkorlik so‘rovingiz bulutda qayd etildi.');
    return { ok: true };
  };

  const toggleSaveStartup = (startupId: string) => {
    if (!firebaseUser) return;
    const exists = state.savedStartupIds.includes(startupId);
    const next = exists
      ? state.savedStartupIds.filter((id) => id !== startupId)
      : [startupId, ...state.savedStartupIds].slice(0, 100);
    setState((prev) => ({ ...prev, savedStartupIds: next }));
    void updateUserProfileFields(firebaseUser.uid, { savedStartupIds: next });
  };

  const incrementStartupView = (startupId: string) => {
    const target = state.startups.find((s) => s.id === startupId);
    setState((prev) => ({
      ...prev,
      startups: prev.startups.map((s) => (s.id === startupId ? { ...s, views: s.views + 1 } : s)),
    }));
    if (target && !target.isDemo) {
      void incrementStartupViewDoc(startupId);
    }
  };

  const updateCV = (cv: CVData, silent = false) => {
    setState((prev) => ({ ...prev, cv }));
    if (firebaseUser && state.currentUser) {
      if (cvDebounceRef.current) clearTimeout(cvDebounceRef.current);
      const uid = firebaseUser.uid;
      if (silent) {
        cvDebounceRef.current = setTimeout(() => {
          void updateUserProfileFields(uid, { cv });
        }, 1200);
      } else {
        void updateUserProfileFields(uid, { cv });
      }
    }
    if (!silent) {
      showToast('CV ma’lumotlari bulutda saqlandi.');
    }
  };

  const addJobVacancy = async (
    payload: Omit<JobVacancy, 'id' | 'isDemo' | 'verified' | 'status' | 'employerUid'>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!firebaseUser || !state.currentUser) {
      return { ok: false, error: 'Vakansiya joylash uchun tizimga kiring.' };
    }
    if (state.currentUser.role !== 'employer' && !isAdminUser) {
      return { ok: false, error: 'Vakansiya joylash faqat "Ish beruvchi" roli uchun ochiq.' };
    }
    try {
      const created = await createJobVacancyDoc(firebaseUser.uid, payload);
      const notif = await createNotificationDoc(
        firebaseUser.uid,
        'Yangi vakansiya joylandi',
        `"${created.title}" (${created.company}) e’loni faollashtirildi.`
      );
      setState((prev) => ({
        ...prev,
        jobs: [created, ...prev.jobs],
        notifications: [notif, ...prev.notifications],
      }));
      showToast(`"${created.title}" vakansiyasi joylandi!`);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Vakansiyani bulutga saqlashda xatolik yuz berdi.' };
    }
  };

  const applyToJob = (jobId: string, coverNote: string) => {
    if (!state.currentUser || !firebaseUser) {
      return { ok: false, error: 'Vakansiyaga ariza yuborish uchun avval tizimga kiring.' };
    }
    const job = state.jobs.find((j) => j.id === jobId);
    if (!job) return { ok: false, error: 'Vakansiya topilmadi.' };
    const already = state.jobApplications.some(
      (a) => a.jobId === jobId && a.applicantId === state.currentUser?.id
    );
    if (already) {
      return { ok: false, error: 'Siz ushbu vakansiyaga allaqachon ariza yuborgansiz.' };
    }

    const uid = firebaseUser.uid;
    const applicantName = state.currentUser.name;
    const cvSnapshot = { ...state.cv, fullName: state.cv.fullName || applicantName };

    void (async () => {
      const created = await createJobApplicationDoc(uid, {
        jobId,
        jobTitle: job.title,
        company: job.company,
        applicantName,
        coverNote,
        cvSnapshot,
        employerUid: job.employerUid,
      });
      const notif = await createNotificationDoc(
        uid,
        'Ish arizasi yuborildi',
        `"${job.title}" (${job.company}) uchun CV bilan ariza yuborildi.`
      );
      setState((prev) => ({
        ...prev,
        jobApplications: [created, ...prev.jobApplications],
        notifications: [notif, ...prev.notifications],
      }));
    })();

    showToast('Arizangiz CV bilan birga bulutga yuborildi.');
    return { ok: true };
  };

  const updateJobApplicationStatus = (appId: string, status: JobApplication['status']) => {
    if (!firebaseUser || !state.currentUser) return;
    if (state.currentUser.role !== 'employer' && !isAdminUser) return;
    setState((prev) => ({
      ...prev,
      jobApplications: prev.jobApplications.map((a) => (a.id === appId ? { ...a, status } : a)),
    }));
    void adminUpdateCollectionStatus('jobApplications', appId, status);
    showToast(`Nomzod arizasi "${status}" holatiga o‘tkazildi.`);
  };

  const toggleSaveJob = (jobId: string) => {
    if (!firebaseUser) return;
    const exists = state.savedJobIds.includes(jobId);
    const next = exists
      ? state.savedJobIds.filter((id) => id !== jobId)
      : [jobId, ...state.savedJobIds].slice(0, 100);
    setState((prev) => ({ ...prev, savedJobIds: next }));
    void updateUserProfileFields(firebaseUser.uid, { savedJobIds: next });
  };

  const applyToGrant = (payload: Omit<GrantApplication, 'id' | 'applicantId' | 'status' | 'createdAt'>) => {
    if (!state.currentUser || !firebaseUser) {
      return { ok: false, error: 'Grantga ariza topshirish uchun avval tizimga kiring.' };
    }
    const uid = firebaseUser.uid;
    void (async () => {
      const created = await createGrantApplicationDoc(uid, payload);
      const notif = await createNotificationDoc(
        uid,
        'Grant arizasi qayd etildi',
        `"${payload.grantTitle}" uchun arizangiz saqlandi.`
      );
      setState((prev) => ({
        ...prev,
        grantApplications: [created, ...prev.grantApplications],
        notifications: [notif, ...prev.notifications],
      }));
    })();

    showToast('Grant arizangiz bulutda saqlandi!');
    return { ok: true };
  };

  const requestMentorship = (mentorId: string, topic: string, message: string) => {
    if (!state.currentUser || !firebaseUser) {
      return { ok: false, error: 'Mentorlik so‘rovi yuborish uchun avval tizimga kiring.' };
    }
    const mentor = state.mentors.find((m) => m.id === mentorId);
    if (!mentor) return { ok: false, error: 'Mentor topilmadi.' };
    const uid = firebaseUser.uid;
    const userName = state.currentUser.name;

    void (async () => {
      const created = await createMentorshipRequestDoc(uid, {
        mentorId,
        mentorName: mentor.name,
        userName,
        topic,
        message,
      });
      const notif = await createNotificationDoc(
        uid,
        'Mentorlik so‘rovi yuborildi',
        `${mentor.name} ga "${topic}" mavzusida so‘rov yuborildi.`
      );
      setState((prev) => ({
        ...prev,
        mentorshipRequests: [created, ...prev.mentorshipRequests],
        notifications: [notif, ...prev.notifications],
      }));
    })();

    showToast(`${mentor.name} ga mentorlik so‘rovi yuborildi.`);
    return { ok: true };
  };

  const addArticle = (payload: Omit<ClubArticle, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'comments' | 'isDemo'>) => {
    if (!firebaseUser || !state.currentUser) return;
    const uid = firebaseUser.uid;
    const authorName = state.currentUser.name;
    void (async () => {
      const created = await createArticleDoc(uid, authorName, payload);
      setState((prev) => ({
        ...prev,
        articles: [created, ...prev.articles],
      }));
      showToast('Yangi material Yoshlar klubiga qo‘shildi!');
    })();
  };

  const loadArticleComments = (articleId: string) => {
    if (!firebaseUser || loadedCommentsRef.current.has(articleId)) return;
    loadedCommentsRef.current.add(articleId);
    void (async () => {
      const cloudComments = await fetchArticleCommentsDoc(articleId);
      if (cloudComments.length === 0) return;
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => {
          if (a.id !== articleId) return a;
          const existingIds = new Set(a.comments.map((c) => c.id));
          const merged = [
            ...a.comments,
            ...cloudComments.filter((c) => !existingIds.has(c.id)),
          ];
          return { ...a, comments: merged };
        }),
      }));
    })();
  };

  const addComment = (articleId: string, text: string) => {
    if (!firebaseUser || !state.currentUser) return;
    const uid = firebaseUser.uid;
    const authorName = state.currentUser.name;
    void (async () => {
      const created = await createArticleCommentDoc(articleId, uid, authorName, text);
      setState((prev) => ({
        ...prev,
        articles: prev.articles.map((a) =>
          a.id === articleId ? { ...a, comments: [...a.comments, created] } : a
        ),
      }));
      showToast('Fikringiz qo‘shildi.');
    })();
  };

  const toggleSaveArticle = (articleId: string) => {
    if (!firebaseUser) return;
    const exists = state.savedArticleIds.includes(articleId);
    const next = exists
      ? state.savedArticleIds.filter((id) => id !== articleId)
      : [articleId, ...state.savedArticleIds].slice(0, 100);
    setState((prev) => ({ ...prev, savedArticleIds: next }));
    void updateUserProfileFields(firebaseUser.uid, { savedArticleIds: next });
  };

  const toggleJoinGroup = (groupId: string) => {
    if (!firebaseUser) return;
    const joined = state.joinedGroupIds.includes(groupId);
    const nextIds = joined
      ? state.joinedGroupIds.filter((id) => id !== groupId)
      : [groupId, ...state.joinedGroupIds].slice(0, 50);
    setState((prev) => ({
      ...prev,
      joinedGroupIds: nextIds,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, memberCount: joined ? g.memberCount - 1 : g.memberCount + 1 } : g
      ),
    }));
    void updateUserProfileFields(firebaseUser.uid, { joinedGroupIds: nextIds });
  };

  const submitReport = (payload: Omit<SafetyReport, 'id' | 'status' | 'createdAt' | 'reporterName'>) => {
    if (!firebaseUser || !state.currentUser) return;
    const uid = firebaseUser.uid;
    const name = state.currentUser.name;
    void (async () => {
      const created = await createReportDoc(uid, name, payload);
      setState((prev) => ({ ...prev, reports: [created, ...prev.reports] }));
      showToast('Shikoyat xavfsizlik va moderatsiya bo‘limiga yuborildi.');
    })();
  };

  const markNotificationsRead = () => {
    if (!firebaseUser) return;
    const unreadIds = state.notifications.filter((n) => !n.read).map((n) => n.id);
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    void markAllNotificationsReadDoc(firebaseUser.uid, unreadIds);
  };

  const markNotificationRead = (id: string) => {
    if (!firebaseUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
    void markNotificationReadDoc(firebaseUser.uid, id);
  };

  const moderateStartup = (startupId: string, status: ModerationStatus) => {
    if (!firebaseUser || !isAdminUser) return;
    const target = state.startups.find((s) => s.id === startupId);
    setState((prev) => ({
      ...prev,
      startups: prev.startups.map((s) => (s.id === startupId ? { ...s, status } : s)),
    }));
    void adminUpdateStartupStatus(startupId, status, firebaseUser.uid, Boolean(target && !target.isDemo));
    showToast('Startap holati yangilandi.');
  };

  const toggleJobVerification = (jobId: string) => {
    if (!firebaseUser || !isAdminUser) return;
    const target = state.jobs.find((j) => j.id === jobId);
    const nextVal = !(target?.verified ?? false);
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, verified: nextVal } : j)),
    }));
    void adminSetCatalogOverride('job', jobId, { verified: nextVal }, firebaseUser.uid);
    showToast('Vakansiya tekshiruv holati o‘zgartirildi.');
  };

  const addGrant = (grant: Omit<GrantOpportunity, 'id' | 'isDemo'>) => {
    if (!firebaseUser || !isAdminUser) return;
    const uid = firebaseUser.uid;
    void (async () => {
      const created = await createGrantDoc(uid, grant);
      setState((prev) => ({ ...prev, grants: [created, ...prev.grants] }));
      showToast('Yangi grant e’loni bulutga qo‘shildi.');
    })();
  };

  const updateGrantApplicationStatus = (appId: string, status: GrantApplicationStatus) => {
    if (!firebaseUser || !isAdminUser) return;
    setState((prev) => ({
      ...prev,
      grantApplications: prev.grantApplications.map((a) => (a.id === appId ? { ...a, status } : a)),
    }));
    void adminUpdateCollectionStatus('grantApplications', appId, status);
    showToast(`Ariza holati "${status}" ga o‘zgartirildi.`);
  };

  const toggleMentorApproval = (mentorId: string) => {
    if (!firebaseUser || !isAdminUser) return;
    const target = state.mentors.find((m) => m.id === mentorId);
    const nextVal = !(target?.approved ?? true);
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) => (m.id === mentorId ? { ...m, approved: nextVal } : m)),
    }));
    void adminSetCatalogOverride('mentor', mentorId, { approved: nextVal }, firebaseUser.uid);
    showToast('Mentor tasdiqlash holati yangilandi.');
  };

  const toggleUserBlock = (userId: string) => {
    if (!firebaseUser || !isAdminUser) return;
    const target = state.users.find((u) => u.id === userId);
    const nextBlocked = !(target?.blocked ?? false);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, blocked: nextBlocked } : u)),
    }));
    void updateUserProfileFields(userId, { blocked: nextBlocked });
    showToast('Foydalanuvchi holati yangilandi.');
  };

  const resolveReport = (reportId: string, status: SafetyReport['status']) => {
    if (!firebaseUser || !isAdminUser) return;
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
    }));
    void adminUpdateCollectionStatus('reports', reportId, status);
    showToast('Shikoyat holati yangilandi.');
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    if (firebaseUser && state.currentUser && patch.activeRegion) {
      void updateUserProfileFields(firebaseUser.uid, { activeRegion: patch.activeRegion });
    }
    showToast('Platforma sozlamalari saqlandi.');
  };

  const resetDemoData = () => {
    if (!firebaseUser) return;
    saveStartupDraft(null);
    void hydrateFromCloud(firebaseUser);
    showToast('Bulutdagi ma’lumotlar qayta yuklandi.');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        theme,
        route,
        selectedId,
        searchQuery,
        authModalMode,
        commandPaletteOpen,
        toastMessage,
        authReady,
        authBusy,
        authError,
        pendingRole,
        workspaceLoading,
        needsOnboarding,
        firebaseUser,
        isAdminUser,
        navigate,
        toggleTheme,
        setSearchQuery,
        recordSearch,
        clearRecentSearches,
        openAuthModal: setAuthModalMode,
        setPendingRole,
        clearAuthError,
        setCommandPaletteOpen,
        showToast,
        signInWithGoogle,
        completeOnboarding,
        switchRole,
        logout,
        updateCurrentUser,
        addStartup,
        saveStartupDraft,
        submitCollaboration,
        toggleSaveStartup,
        incrementStartupView,
        updateCV,
        addJobVacancy,
        applyToJob,
        updateJobApplicationStatus,
        toggleSaveJob,
        applyToGrant,
        requestMentorship,
        addArticle,
        addComment,
        loadArticleComments,
        toggleSaveArticle,
        toggleJoinGroup,
        submitReport,
        markNotificationsRead,
        markNotificationRead,
        moderateStartup,
        toggleJobVerification,
        addGrant,
        updateGrantApplicationStatus,
        toggleMentorApproval,
        toggleUserBlock,
        resolveReport,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
