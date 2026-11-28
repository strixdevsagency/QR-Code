import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, MessageSquare, Briefcase, Zap, HelpCircle, Shield, AlertCircle } from 'lucide-react';
import { db } from '../../services/db';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { playTactileClick } from '../../utils/audioFeedback';
import { CATEGORIES, type InquiryCategory } from './contactConfig';

export const ContactSection: React.FC = () => {
  const [category, setCategory] = useState<InquiryCategory>('general');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });

  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeCategory = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSending(true);
    setErrorMessage(null);

    try {
      // 1. Save to local device database
      db.saveLead({
        name: formData.name,
        company: formData.company || 'Individual / Independent',
        email: formData.email,
        website: '',
        region: 'Global',
        tier: category.toUpperCase(),
        message: `[Category: ${activeCategory.label}] ${formData.message}`,
      });

      // 2. Transmit via transactional email API endpoint with strict verification
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'contact_inquiry',
          email: formData.email,
          name: formData.name,
          company: formData.company,
          category: activeCategory.label,
          message: formData.message,
        }),
      });

      if (!res.ok) {
        if (res.status === 429) {
          throw new Error('Too many requests. Please wait a minute or email strixdevs1.0@gmail.com directly.');
        }
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to submit inquiry. Please reach out to strixdevs1.0@gmail.com.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to submit message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const getCategoryIcon = (id: InquiryCategory) => {
    switch (id) {
      case 'general': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'sponsor': return <Briefcase className="w-3.5 h-3.5" />;
      case 'enterprise': return <Zap className="w-3.5 h-3.5" />;
      case 'support': return <HelpCircle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <section id="contact" className="my-20 max-w-5xl mx-auto px-4 scroll-mt-24">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-white/[0.08] text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <Mail className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
          <span>Get in Touch</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-[-0.03em] bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Contact & Collaboration
        </h2>
        <p className="text-zinc-400 mt-2.5 text-xs sm:text-sm leading-relaxed text-balance">
          Have questions regarding commercial vector print runs, enterprise API licensing, or technical feedback? Our engineering team responds within 24 hours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Information Cards */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-3">
            <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider block">
              Direct Engineering Inquiries
            </span>
            <a
              href="mailto:partnerships@strixdevs.com"
              className="text-sm font-semibold text-white hover:text-blue-400 transition-colors block truncate"
            >
              partnerships@strixdevs.com
            </a>
            <p className="text-xs text-zinc-400 leading-relaxed">
              For high-volume vector APIs, sponsorships, and technical consulting.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-3">
            <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider block">Response SLA</span>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Under 24 Hours</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every message is routed directly to active core contributors at StrixDevs.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#38bdf8]/10 to-zinc-900/60 border border-[#38bdf8]/25 space-y-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#38bdf8]" />
              Enterprise Data Guarantee
            </span>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Your inquiry and contact details are stored securely under strict non-disclosure policies. Zero marketing spam.
            </p>
          </div>
        </div>

        {/* Right Form Container */}
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-zinc-900/80 border border-white/[0.1] shadow-2xl backdrop-blur-xl">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Inquiry Received</h3>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-white">{formData.name}</strong>. Your message has been safely logged in our system. We will reply to <span className="text-[#38bdf8] font-mono text-xs">{formData.email}</span> shortly.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', email: '', company: '', message: '' });
                }}
                className="mt-4 border-white/10 text-xs"
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Category Segment Selector */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2.5">
                  Select Topic
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          playTactileClick();
                          setCategory(cat.id);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.97] ${
                          isSelected
                            ? 'border-[#38bdf8]/60 bg-[#38bdf8]/15 text-[#38bdf8] ring-1 ring-[#38bdf8]/30 shadow-sm font-semibold'
                            : 'border-white/[0.08] bg-zinc-950/60 text-zinc-400 hover:text-zinc-200 hover:border-white/15'
                        }`}
                      >
                        <span className={isSelected ? 'text-[#38bdf8]' : 'text-zinc-500'}>
                          {getCategoryIcon(cat.id)}
                        </span>
                        <span className="whitespace-normal text-center leading-tight">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Input Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Full Name"
                  required
                  placeholder="Jane Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <Input
                  label="Business or Personal Email"
                  type="email"
                  required
                  placeholder="jane@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <Input
                label="Company / Organization (Optional)"
                placeholder="Acme Global Inc. or Independent Project"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              />

              <Textarea
                label="Your Message or Request"
                rows={4}
                required
                placeholder={activeCategory.placeholderText}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                disabled={isSending}
                className="gap-2 font-bold cursor-pointer shadow-lg shadow-white/5"
              >
                {isSending ? (
                  <span>Transmitting...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-zinc-950" />
                    <span>Send Inquiry to StrixDevs</span>
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
