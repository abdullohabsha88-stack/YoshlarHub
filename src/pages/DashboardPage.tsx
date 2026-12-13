import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Rocket,
  Settings,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UZBEKISTAN_REGIONS } from '../data/seedData';
import { calculateProfileCompleteness } from '../utils/logic';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';

type DashTab =
  | 'overview'
  | 'startups'
  | 'applications'
  | 'saved'
  | 'mentorship'
  | 'groups'
  | 'notifications'
  | 'settings';

export function DashboardPage() {
  const {
    state,
    navigate,
    openAuthModal,
    updateCurrentUser,
    markNotificationsRead,
    markNotificationRead,
    toggleSaveStartup,
    toggleSaveJob,
    toggleJoinGroup,
  } = useApp();

  const [tab, setTab] = useState<DashTab>('overview');
  const user = state.currentUser;

  const [editName, setEditName] = useState(user?.name ?? '');
  const [editRegion, setEditRegion] = useState(user?.region ?? 'Andijon viloyati');
  const [editDistrict, setEditDistrict] = useState(user?.district ?? '');
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const [editSkills, setEditSkills] = useState((user?.skills ?? []).join(', '));
  const [hideContacts, setHideContacts] = useState(user?.hidePrivateContacts ?? true);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditRegion(user.region);
      setEditDistrict(user.district);
      setEditBio(user.bio);
      setEditSkills(user.skills.join(', '));
      setHideContacts(user.hidePrivateContacts);
    }
  }, [user?.id, user]);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <User className="w-12 h-12 text-slate-400 mx-auto" />
        <h1 className="font-display font-bold text-2xl text-[#0B1630] dark:text-white">
          Shaxsiy kabinetga kiring
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Profil, CV, arizalar va saqlangan imkoniyatlarni ko‘rish uchun demo profilga kiring yoki ro‘yxatdan o‘ting.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-5 py-2.5 bg-[#0B1630] dark:bg-blue-600 text-white text-sm font-semibold rounded-xl"
          >
            Demo kirish
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-xl"
          >
            Ro‘yxatdan o‘tish
          </button>
        </div>
      </div>
    );
  }

  const completeness = calculateProfileCompleteness(user, state.cv);
  const myStartups = state.startups.filter((s) => s.authorId === user.id);
  const myJobApps = state.jobApplications.filter((a) => a.applicantId === user.id);
  const myGrantApps = state.grantApplications.filter((a) => a.applicantId === user.id);
  const myMentorships = state.mentorshipRequests.filter((m) => m.userId === user.id);
  const savedStartups = state.startups.filter((s) => state.savedStartupIds.includes(s.id));
  const savedJobs = state.jobs.filter((j) => state.savedJobIds.includes(j.id));
  const joinedGroups = state.groups.filter((g) => state.joinedGroupIds.includes(g.id));
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name: editName.trim() || user.name,
      region: editRegion,
      district: editDistrict.trim(),
      bio: editBio.trim(),
      skills: editSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      hidePrivateContacts: user.isMinor ? true : hideContacts,
    });
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Shaxsiy kabinet' },
        ]}
      />

      {/* Header Summary */}
      <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">Shaxsiy kabinet</span>
            <span aria-hidden="true">·</span>
            <span>Rol: {user.role.toUpperCase()}</span>
            <span aria-hidden="true">·</span>
            <span>
              {user.region}, {user.district}
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
            {user.name}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{user.bio}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
          <div className="bg-slate-50 dark:bg-[#080F20] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 min-w-[200px]">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5">
              <span>Profil to‘liqligi</span>
              <span className="font-mono font-bold text-[#0B1630] dark:text-white tabular-nums">
                {completeness}%
              </span>
            </div>
            <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('jobs', 'cv')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>Mening CV im</span>
          </button>
        </div>
      </div>

      {user.isMinor && (
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm text-blue-950 dark:text-blue-100 flex items-start gap-2.5">
          <Shield className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
          <span>
            <strong>Voyaga yetmagan foydalanuvchi himoyasi faol:</strong> Sizning shaxsiy aloqa ma’lumotlaringiz yashirilgan, nazoratsiz shaxsiy chatlar va moliyaviy/investitsiya bitimlari o‘chirilgan.
          </span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Umumiy ko‘rinish', icon: User },
          { id: 'startups', label: `Mening startaplarim (${myStartups.length})`, icon: Rocket },
          {
            id: 'applications',
            label: `Arizalarim (${myJobApps.length + myGrantApps.length})`,
            icon: Briefcase,
          },
          {
            id: 'saved',
            label: `Saqlanganlar (${savedStartups.length + savedJobs.length})`,
            icon: Bookmark,
          },
          { id: 'mentorship', label: `Mentorlik (${myMentorships.length})`, icon: GraduationCap },
          { id: 'groups', label: `Guruhlarim (${joinedGroups.length})`, icon: Users },
          { id: 'notifications', label: `Bildirishnomalar (${unreadCount})`, icon: Bell },
          { id: 'settings', label: 'Sozlamalar', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as DashTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0B1630] dark:bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#0B1630] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Mening startaplarim</div>
            <div className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white tabular-nums">
              {myStartups.length}
            </div>
            <button
              type="button"
              onClick={() => setTab('startups')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 pt-1"
            >
              Boshqarish →
            </button>
          </div>
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Ish arizalarim</div>
            <div className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white tabular-nums">
              {myJobApps.length}
            </div>
            <button
              type="button"
              onClick={() => setTab('applications')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 pt-1"
            >
              Ko‘rish →
            </button>
          </div>
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Grant arizalarim</div>
            <div className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white tabular-nums">
              {myGrantApps.length}
            </div>
            <button
              type="button"
              onClick={() => setTab('applications')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 pt-1"
            >
              Holatini ko‘rish →
            </button>
          </div>
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Qo‘shilgan guruhlar</div>
            <div className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white tabular-nums">
              {joinedGroups.length}
            </div>
            <button
              type="button"
              onClick={() => setTab('groups')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 pt-1"
            >
              Klubga o‘tish →
            </button>
          </div>
        </div>
      )}

      {tab === 'startups' && (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Mening startaplarim
            </h2>
            <button
              type="button"
              onClick={() => navigate('startups', 'create')}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
            >
              + Yangi startap
            </button>
          </div>
          {myStartups.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Siz hali startap joylashtirmagansiz.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myStartups.map((st) => (
                <div key={st.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-[#0B1630] dark:text-white">{st.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {st.category} · {st.stage} · Holat:{' '}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {st.status === 'approved'
                          ? 'Tasdiqlangan'
                          : st.status === 'pending'
                            ? 'Tekshiruvda'
                            : 'Rad etilgan'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('startups', st.id)}
                    className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Sahifani ochish
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'applications' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Yuborgan ish arizalarim ({myJobApps.length})</span>
            </h2>
            {myJobApps.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-slate-400 space-y-2">
                <p>Hali vakansiyalarga ariza yubormagansiz.</p>
                <button
                  type="button"
                  onClick={() => navigate('jobs')}
                  className="text-blue-700 dark:text-blue-400 font-semibold text-xs"
                >
                  Vakansiyalarni ko‘rish →
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {myJobApps.map((app) => (
                  <div key={app.id} className="py-3 space-y-1">
                    <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                      {app.jobTitle}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {app.company} · Sana: {app.createdAt} · Holat:{' '}
                      <strong className="text-teal-700 dark:text-teal-400">{app.status}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>Grant arizalarim ({myGrantApps.length})</span>
            </h2>
            {myGrantApps.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-slate-400 space-y-2">
                <p>Hali grant arizasi yubormagansiz.</p>
                <button
                  type="button"
                  onClick={() => navigate('grants')}
                  className="text-teal-700 dark:text-teal-400 font-semibold text-xs"
                >
                  Grantlarni ko‘rish →
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {myGrantApps.map((ga) => (
                  <div key={ga.id} className="py-3 space-y-1">
                    <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                      {ga.grantTitle}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {ga.organization} · Sana: {ga.createdAt} · Holat:{' '}
                      <strong className="text-blue-700 dark:text-blue-400">{ga.status}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'saved' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Saqlangan startaplar ({savedStartups.length})
            </h2>
            {savedStartups.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Saqlangan startaplar yo‘q.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {savedStartups.map((st) => (
                  <div key={st.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {st.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {st.category} · {st.stage}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('startups', st.id)}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400"
                      >
                        Ko‘rish
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveStartup(st.id)}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Saqlangan vakansiyalar ({savedJobs.length})
            </h2>
            {savedJobs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">Saqlangan vakansiyalar yo‘q.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {savedJobs.map((job) => (
                  <div key={job.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                        {job.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {job.company} · {job.city}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('jobs', job.id)}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400"
                      >
                        Ko‘rish
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveJob(job.id)}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        O‘chirish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'mentorship' && (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Mentorlik so‘rovlarim
            </h2>
            <button
              type="button"
              onClick={() => navigate('mentors')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400"
            >
              Mentor tanlash →
            </button>
          </div>
          {myMentorships.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hali mentorlik so‘rovi yubormagansiz.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myMentorships.map((req) => (
                <div key={req.id} className="py-3 space-y-1">
                  <div className="font-semibold text-sm text-[#0B1630] dark:text-white">
                    {req.mentorName} — {req.topic}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{req.message}</p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Sana: {req.createdAt} · Holat:{' '}
                    <strong className="text-teal-700 dark:text-teal-400">{req.status}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'groups' && (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Men qo‘shilgan guruhlar
            </h2>
            <button
              type="button"
              onClick={() => navigate('club')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400"
            >
              Klubni ko‘rish →
            </button>
          </div>
          {joinedGroups.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hali birorta guruhga qo‘shilmagansiz.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {joinedGroups.map((g) => (
                <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#0B1630] dark:text-white">{g.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {g.category} · {g.nextEvent}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleJoinGroup(g.id)}
                    className="text-xs text-rose-600 dark:text-rose-400 font-medium"
                  >
                    Guruhdan chiqish
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
              Bildirishnomalar
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markNotificationsRead}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Barchasini o‘qilgan deb belgilash</span>
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.read && markNotificationRead(n.id)}
                className={`py-3.5 space-y-1 cursor-pointer ${
                  !n.read ? 'bg-blue-50/50 dark:bg-blue-950/30 -mx-3 px-3 rounded-lg' : ''
                }`}
              >
                <div className="flex items-center justify-between text-sm font-semibold text-[#0B1630] dark:text-white">
                  <span>{n.title}</span>
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                    {n.createdAt}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-w-2xl"
        >
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Profil va maxfiylik sozlamalari
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ism-familiya
              </label>
              <input
                id="prof-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="prof-region" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Viloyat
              </label>
              <select
                id="prof-region"
                value={editRegion}
                onChange={(e) => setEditRegion(e.target.value)}
                className={inputClass}
              >
                {UZBEKISTAN_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="prof-district" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Shahar / Tuman
            </label>
            <input
              id="prof-district"
              type="text"
              value={editDistrict}
              onChange={(e) => setEditDistrict(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              O‘zingiz haqingizda
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="prof-skills" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Ko‘nikmalar (vergul bilan)
            </label>
            <input
              id="prof-skills"
              type="text"
              value={editSkills}
              onChange={(e) => setEditSkills(e.target.value)}
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={user.isMinor ? true : hideContacts}
              disabled={user.isMinor}
              onChange={(e) => setHideContacts(e.target.checked)}
              className="rounded"
            />
            <span>Ochiq profilda telefon va manzil kabi shaxsiy ma’lumotlarni yashirish</span>
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
          >
            O‘zgarishlarni saqlash
          </button>
        </form>
      )}
    </div>
  );
}
