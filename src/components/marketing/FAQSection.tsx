import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Sparkles } from 'lucide-react';
import { playTactileClick } from '../../utils/audioFeedback';
import { FAQS, type FAQItem } from '../../constants/faqs';

interface FAQSectionProps {
  faqs?: FAQItem[];
  subtitle?: string;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs, subtitle }) => {
  const items = faqs && faqs.length > 0 ? faqs : FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    playTactileClick();
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="my-20 max-w-4xl mx-auto px-4 scroll-mt-24">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-white/[0.08] text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <HelpCircle className="w-3.5 h-3.5 text-[#38bdf8]" aria-hidden="true" />
          <span>Knowledge Base</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-[-0.03em] bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Frequently Asked Questions
        </h2>
        <p className="text-zinc-400 max-w-2xl mx-auto mt-2.5 text-xs sm:text-sm leading-relaxed text-balance">
          {subtitle || 'Everything you need to know about vector QR code generation, physical print preparation, error correction algorithms, and offline data privacy.'}
        </p>
      </div>

      <div className="space-y-3">
        {items.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? 'border-[#38bdf8]/35 bg-zinc-900/90 shadow-lg shadow-[#38bdf8]/5'
                  : 'border-white/[0.06] bg-zinc-900/40 hover:border-white/[0.12] hover:bg-zinc-900/60'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer select-none"
                aria-expanded={isOpen}
              >
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#38bdf8] block">
                    {faq.category}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                    {faq.question}
                  </h3>
                </div>
                <div
                  className={`w-7 h-7 rounded-lg border border-white/[0.08] bg-zinc-950 flex items-center justify-center shrink-0 text-zinc-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/30' : ''
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-5 sm:px-5 pt-0 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/[0.04] mt-1 animate-in fade-in duration-150">
                  <p className="pt-3">{faq.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
