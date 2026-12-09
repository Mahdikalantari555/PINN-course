import { useState } from 'react';
import { InteractiveEquation } from '../data/types';
import { MathBlock } from './MathBlock';

interface InteractiveEquationCardProps {
  equation: InteractiveEquation;
}

export function InteractiveEquationCard({ equation }: InteractiveEquationCardProps) {
  const [selectedSymbolId, setSelectedSymbolId] = useState<string>(equation.symbols[0]?.id ?? '');
  const activeSymbol =
    equation.symbols.find((s) => s.id === selectedSymbolId) ?? equation.symbols[0];

  return (
    <section
      aria-label={`کالبدشکاف فرمول: ${equation.titleFa}`}
      className="my-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h4 className="text-base font-semibold text-slate-900">{equation.titleFa}</h4>
          <p className="mt-0.5 text-xs text-slate-500">
            <span className="font-latin">{equation.titleEn}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-latin">{equation.sourceCitation}</span>
          </p>
        </div>
      </div>

      {/* Intuition lead-in */}
      <p className="mt-3 text-sm leading-7 text-slate-700">
        <span className="font-semibold text-slate-900">شهود ساده: </span>
        {equation.intuitionSummary}
      </p>

      {/* Main rendered equation */}
      <div className="my-4 rounded-lg bg-slate-50 px-4 py-4 border border-slate-200/80">
        <MathBlock latex={equation.latex} displayMode className="text-slate-900 text-base sm:text-lg" />
      </div>

      {/* Clickable symbol selector */}
      <div className="mt-4">
        <p className="text-xs font-medium text-slate-500 mb-2">
          برای کالبدشکافی کامل، روی هر نماد کلیک کنید:
        </p>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={`نمادهای ${equation.titleFa}`}>
          {equation.symbols.map((sym) => {
            const isActive = sym.id === activeSymbol?.id;
            return (
              <button
                key={sym.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSymbolId(sym.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <MathBlock latex={sym.symbolLatex} className={isActive ? 'text-white' : 'text-slate-900'} />
                <span>{sym.nameFa}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active symbol dissection panel */}
      {activeSymbol && (
        <div
          role="tabpanel"
          className="mt-4 rounded-lg bg-[#F8FAFC] p-4 border border-slate-200/70"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center rounded-md bg-white px-2.5 py-1 border border-slate-200 text-[#1D4ED8]">
                <MathBlock latex={activeSymbol.symbolLatex} />
              </span>
              <span className="text-sm font-semibold text-slate-900">{activeSymbol.nameFa}</span>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              واحد / بازه: {activeSymbol.unitOrRange}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-7">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">معنی شهودی و فیزیکی</div>
              <p className="text-slate-700">{activeSymbol.intuition}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">نقش ریاضی در آموزش</div>
              <p className="text-slate-700">{activeSymbol.mathRole}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
