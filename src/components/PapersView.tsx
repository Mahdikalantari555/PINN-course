import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search } from 'lucide-react';
import { PAPER_LIBRARY } from '../data/papers';
import { PaperCategory, PaperRecord } from '../data/types';
import { MathBlock } from './MathBlock';

interface PapersViewProps {
  bookmarkedIds: string[];
  onToggleBookmark: (paperId: string) => void;
}

const CATEGORY_TABS: { id: 'all' | 'bookmarked' | PaperCategory; label: string }[] = [
  { id: 'all', label: 'همه منابع' },
  { id: 'khuzestan_hamzeh', label: 'دکتر حمزه و خوزستان' },
  { id: 'agri_hybrid', label: 'AgriPINN و کشاورزی هیبرید' },
  { id: 'physics_obs', label: 'مدل‌های فیزیکی و مشاهده' },
  { id: 'dynamics_ssl', label: 'حل‌گر، جذب داده و SSL' },
  { id: 'foundational', label: 'بنیادین PINN' },
  { id: 'pathology', label: 'پاتولوژی و آموزش' },
  { id: 'bookmarked', label: 'نشان‌شده‌ها' },
];

export function PapersView({ bookmarkedIds, onToggleBookmark }: PapersViewProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'bookmarked' | PaperCategory>('all');
  const [query, setQuery] = useState<string>('');
  const [selectedPaperId, setSelectedPaperId] = useState<string>('agripinn-2026');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAPER_LIBRARY.filter((p) => {
      if (activeCategory === 'bookmarked' && !bookmarkedIds.includes(p.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'bookmarked' && p.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const hay = `${p.shortName} ${p.title} ${p.authors} ${p.paradigm} ${p.summaryFa} ${p.khuzestanRelevanceFa} ${p.originTag}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeCategory, query, bookmarkedIds]);

  const selectedPaper: PaperRecord | undefined =
    filtered.find((p) => p.id === selectedPaperId) ?? filtered[0] ?? PAPER_LIBRARY[0];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          کتابخانه مقالات و ماتریس تطبیقی منابع پژوهشی
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-7">
          تمام مقالات بنیادین و مدرن PINN، مقالات کلیدی استخراج‌شده از ریپوی <span className="font-latin">PINN</span> و <span className="font-latin">thesis_research</span> شما (از جمله AgriPINN، Cao 2026، DMC-MTL، DifferLand، SAFY-Sugar، PROSAIL-VAE و Miranda 2025) به‌همراه مطالعات استاد راهنما (دکتر سعید حمزه) و کشت و صنعت امیرکبیر خوزستان با استناد دقیق.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist" aria-label="فیلتر دسته‌بندی مقالات">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === t.id}
              onClick={() => setActiveCategory(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="papers-search" className="sr-only">
            جست‌وجو در مقالات
          </label>
          <input
            id="papers-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو: AgriPINN، حمزه، CWSI، NTK..."
            className="w-full rounded-lg border border-slate-300 bg-white pr-9 pl-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Master-Detail Comparative View */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          مقاله‌ای با این عبارت یا فیلتر پیدا نشد. فیلتر را روی «همه منابع» قرار دهید.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Paper List (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {filtered.map((paper) => {
              const isSelected = paper.id === selectedPaper?.id;
              const isBookmarked = bookmarkedIds.includes(paper.id);
              return (
                <div
                  key={paper.id}
                  className={`p-4 transition-colors ${
                    isSelected ? 'bg-[#EFF6FF]/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPaperId(paper.id)}
                      className="text-right flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-bold text-slate-900">{paper.shortName}</div>
                      <div className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span>{paper.originTag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{paper.year}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-5">
                        {paper.paradigm}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(paper.id)}
                      aria-label={isBookmarked ? `حذف نشان ${paper.shortName}` : `نشان‌گذاری ${paper.shortName}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-[#1D4ED8]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Paper Detailed Dossier (7 cols) */}
          {selectedPaper && (
            <article className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#1D4ED8]">{selectedPaper.originTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{selectedPaper.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-latin">{selectedPaper.identifier}</span>
                </div>
                <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 leading-8">
                  {selectedPaper.shortName}
                </h2>
                <p dir="ltr" className="mt-1 text-xs sm:text-sm text-slate-600 font-latin leading-6 text-right">
                  {selectedPaper.title}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 leading-5">
                  <span dir="ltr" className="font-latin inline-block">{selectedPaper.authors}</span>
                  <span className="mx-1.5" aria-hidden="true">—</span>
                  <span>{selectedPaper.venue}</span>
                </p>
              </div>

              {/* Key Equation */}
              <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-4 py-3">
                <div className="text-[11px] font-semibold text-slate-500 mb-1.5">معادله یا ساختار کلیدی</div>
                <MathBlock latex={selectedPaper.keyEquationLatex} displayMode className="text-slate-900 text-sm sm:text-base" />
              </div>

              {/* Structured metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-6 bg-[#F8FAFC] p-4 rounded-lg border border-slate-200/70">
                <div>
                  <span className="font-semibold text-slate-900 block">معماری و پارادایم:</span>
                  <span className="text-slate-700">{selectedPaper.paradigm}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 block">محصول / دامنه مطالعه:</span>
                  <span className="text-slate-700">{selectedPaper.cropOrDomain}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-semibold text-slate-900 block">نیاز به برچسب و داده:</span>
                  <span className="text-slate-700">{selectedPaper.labelNeed}</span>
                </div>
              </div>

              <div className="space-y-4 text-sm leading-7 text-slate-700">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 mb-1">خلاصه علمی و نوآوری</h3>
                  <p>{selectedPaper.summaryFa}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-emerald-800 mb-1">اعداد و نتایج کلیدی قابل استناد در پایان‌نامه</h3>
                  <p>{selectedPaper.keyNumbersFa}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-amber-800 mb-1">محدودیت‌ها و شکاف باز</h3>
                  <p>{selectedPaper.limitationFa}</p>
                </div>
                <div className="rounded-lg bg-[#EFF6FF] border border-blue-200/80 p-4">
                  <h3 className="text-xs font-bold text-[#1E3A8A] mb-1">
                    کاربرد مستقیم در پایان‌نامه و مزارع نیشکر خوزستان (امیرکبیر)
                  </h3>
                  <p className="text-slate-800">{selectedPaper.khuzestanRelevanceFa}</p>
                </div>
              </div>
            </article>
          )}
        </div>
      )}

      {/* Compact Comparative Matrix Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <h2 className="text-base font-bold text-slate-900">
            ماتریس مقایسه سریع ({filtered.length} مقاله انتخاب‌شده)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">مقاله</th>
                <th className="py-3 px-4 font-semibold">سال</th>
                <th className="py-3 px-4 font-semibold">منبع / خاستگاه</th>
                <th className="py-3 px-4 font-semibold">الگوی فیزیک‌مبنا</th>
                <th className="py-3 px-4 font-semibold">نیاز به برچسب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelectedPaperId(p.id)}
                  className={`cursor-pointer transition-colors ${
                    p.id === selectedPaper?.id ? 'bg-[#EFF6FF]/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{p.shortName}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{p.year}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-600">{p.originTag}</td>
                  <td className="py-3 px-4 max-w-xs">{p.paradigm}</td>
                  <td className="py-3 px-4 max-w-xs text-slate-600">{p.labelNeed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
