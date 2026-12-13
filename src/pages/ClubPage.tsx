import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, BookOpen, Flag, MessageSquare, Plus, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CLUB_CATEGORIES } from '../data/seedData';
import { ReportModal } from '../components/ReportModal';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import type { ClubCategory, ClubContentType } from '../types';

const CONTENT_TYPES: ClubContentType[] = [
  'Maqola',
  'Qisqa bilim kartasi',
  'Amaliy keys',
  'Savol-javob',
  'O‘quv materiali',
  'Tadbir',
];

export function ClubPage() {
  const {
    state,
    selectedId,
    navigate,
    addArticle,
    addComment,
    loadArticleComments,
    toggleSaveArticle,
    toggleJoinGroup,
    updateCurrentUser,
  } = useApp();

  const [tab, setTab] = useState<'content' | 'groups'>('content');
  const [category, setCategory] = useState<string>('Barchasi');
  const [contentType, setContentType] = useState<string>('Barchasi');
  const [showCreate, setShowCreate] = useState(false);

  // New article form
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [formCat, setFormCat] = useState<ClubCategory>('Dasturlash');
  const [formType, setFormType] = useState<ClubContentType>('Maqola');

  // Comment input
  const [commentText, setCommentText] = useState('');
  const [reportTarget, setReportTarget] = useState<{
    targetType: 'article';
    targetId: string;
    targetTitle: string;
  } | null>(null);

  const activeArticle = selectedId ? state.articles.find((a) => a.id === selectedId) : null;

  useEffect(() => {
    if (activeArticle?.id) {
      loadArticleComments(activeArticle.id);
    }
  }, [activeArticle?.id, loadArticleComments]);

  const filteredArticles = state.articles.filter((a) => {
    if (category !== 'Barchasi' && a.category !== category) return false;
    if (contentType !== 'Barchasi' && a.contentType !== contentType) return false;
    return true;
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || content.trim().length < 12) return;
    addArticle({
      title: title.trim(),
      summary: summary.trim() || content.trim().slice(0, 120),
      content: content.trim(),
      category: formCat,
      contentType: formType,
      readMinutes: Math.max(2, Math.ceil(content.trim().split(' ').length / 120)),
    });
    setTitle('');
    setSummary('');
    setContent('');
    setShowCreate(false);
  };

  const handleToggleInterest = (interest: ClubCategory) => {
    if (!state.currentUser) return;
    const exists = state.currentUser.interests.includes(interest);
    const next = exists
      ? state.currentUser.interests.filter((i) => i !== interest)
      : [...state.currentUser.interests, interest];
    updateCurrentUser({ interests: next });
  };

  const inputClass =
    'w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080F20] text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  if (activeArticle) {
    const saved = state.savedArticleIds.includes(activeArticle.id);
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
            { label: 'Yoshlar klubi', onClick: () => navigate('club') },
            { label: activeArticle.title },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('club')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1630] dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Yoshlar klubiga qaytish</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSaveArticle(activeArticle.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors ${
                saved
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>{saved ? 'Saqlangan' : 'Saqlash'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setReportTarget({
                  targetType: 'article',
                  targetId: activeArticle.id,
                  targetTitle: activeArticle.title,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400"
            >
              <Flag className="w-4 h-4" />
              <span>Xabar qilish</span>
            </button>
          </div>
        </div>

        <article className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 space-y-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {activeArticle.category}
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{activeArticle.contentType}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{activeArticle.readMinutes} daqiqa o‘qish</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{activeArticle.createdAt}</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0B1630] dark:text-white">
            {activeArticle.title}
          </h1>
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Muallif: <strong className="text-slate-900 dark:text-white">{activeArticle.authorName}</strong>
          </div>
          <p className="text-base text-slate-700 dark:text-slate-200 font-medium leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-5">
            {activeArticle.summary}
          </p>
          <p className="text-sm sm:text-base text-slate-800 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {activeArticle.content}
          </p>
        </article>

        {/* Comments */}
        <section className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
            Fikr va muhokamalar ({activeArticle.comments.length})
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              addComment(activeArticle.id, commentText.trim());
              setCommentText('');
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              aria-label="Fikr bildirish"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Amaliy fikr yoki savolingizni yozing..."
              className={`flex-1 ${inputClass}`}
              required
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg whitespace-nowrap"
            >
              Fikr bildirish
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {activeArticle.comments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-3">
                Hali fikrlar yo‘q. Birinchi bo‘lib fikr qoldiring.
              </p>
            ) : (
              activeArticle.comments.map((c) => (
                <div key={c.id} className="py-3.5 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <strong className="text-slate-900 dark:text-white">{c.authorName}</strong> · {c.createdAt}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{c.text}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <ReportModal target={reportTarget} onClose={() => setReportTarget(null)} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Ekotizim markazi', onClick: () => navigate('workspace') },
          { label: 'Yoshlar klubi' },
        ]}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-1">
            Youth Club · Bilim va hamkorlik hamjamiyati
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#0B1630] dark:text-white">
            Yoshlar qiziqishlar klubi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Chalg‘ituvchi cheksiz lentalar o‘rniga maqolalar, qisqa bilim kartalari, amaliy keyslar, savol-javoblar va foydali guruhlar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Maqola yoki savol joylash</span>
        </button>
      </div>

      {/* User interests customization */}
      {state.currentUser && (
        <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sizning qiziqishlaringiz (tavsiya tizimi shularga qarab ishlaydi):
          </div>
          <div className="flex flex-wrap gap-2">
            {CLUB_CATEGORIES.map((cat) => {
              const selected = state.currentUser?.interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleToggleInterest(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode Switch */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
            tab === 'content'
              ? 'bg-white dark:bg-[#0B1630] text-[#0B1630] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Bilimlar va maqolalar ({state.articles.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('groups')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
            tab === 'groups'
              ? 'bg-white dark:bg-[#0B1630] text-[#0B1630] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Qiziqishlar guruhlari ({state.groups.length})</span>
        </button>
      </div>

      {tab === 'content' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-[#0B1630] p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <select
              aria-label="Klub yo‘nalishi"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="Barchasi">Barcha yo‘nalishlar</option>
              {CLUB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Material turi"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className={inputClass}
            >
              <option value="Barchasi">Barcha turlar (Maqola, Keys, Savol-javob...)</option>
              {CONTENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                Mos maqola topilmadi
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategory('Barchasi');
                  setContentType('Barchasi');
                }}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium rounded-lg"
              >
                Barcha maqolalarni ko‘rish
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((art) => {
                const saved = state.savedArticleIds.includes(art.id);
                return (
                  <article
                    key={art.id}
                    className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {art.category}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{art.contentType}</span>
                      </div>
                      <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white leading-snug">
                        {art.title}
                      </h2>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                        {art.summary}
                      </p>
                      <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                        {art.authorName} · {art.readMinutes} daqiqa · {art.comments.length} fikr
                      </div>
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveArticle(art.id)}
                        aria-label={`${art.title} saqlash`}
                        className={`p-2 rounded-lg border transition-colors ${
                          saved
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('club', art.id)}
                        className="flex-1 py-2 px-4 bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>O‘qish va muhokama</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {state.groups.map((grp) => {
            const joined = state.joinedGroupIds.includes(grp.id);
            return (
              <article
                key={grp.id}
                className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {grp.category} · {grp.region}
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#0B1630] dark:text-white">
                    {grp.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {grp.description}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 tabular-nums">
                    A’zolar: <strong className="text-slate-900 dark:text-white">{grp.memberCount}</strong> · Uchrashuv: {grp.nextEvent}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleJoinGroup(grp.id)}
                  className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors ${
                    joined
                      ? 'bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/50'
                      : 'bg-[#0B1630] dark:bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {joined ? 'Guruhga qo‘shilgansiz (Chiqish)' : 'Guruhga qo‘shilish'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Article Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Yangi material joylash"
        >
          <div className="bg-white dark:bg-[#0B1630] rounded-2xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display font-bold text-xl text-[#0B1630] dark:text-white">
                Yangi foydali material joylash
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Yopish"
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handlePublish} className="space-y-3.5">
              <div>
                <label htmlFor="art-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Sarlavha *
                </label>
                <input
                  id="art-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="art-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Yo‘nalish
                  </label>
                  <select
                    id="art-cat"
                    value={formCat}
                    onChange={(e) => setFormCat(e.target.value as ClubCategory)}
                    className={inputClass}
                  >
                    {CLUB_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="art-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Material turi
                  </label>
                  <select
                    id="art-type"
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ClubContentType)}
                    className={inputClass}
                  >
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="art-sum" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Qisqacha xulosa
                </label>
                <input
                  id="art-sum"
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="art-body" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Asosiy matn *
                </label>
                <textarea
                  id="art-body"
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg"
                >
                  Joylashtirish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
