import React, { useState } from 'react';
import { LanguageCode, ReadinessCheckItem } from '../types/sheild';

interface IdentityProtectionViewProps {
  language: LanguageCode;
  readinessChecks: ReadinessCheckItem[];
  onToggleReadinessCheck: (id: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const IdentityProtectionView: React.FC<IdentityProtectionViewProps> = ({
  language,
  readinessChecks,
  onToggleReadinessCheck,
  onShowToast,
}) => {
  const [platform, setPlatform] = useState('Instagram');
  const [impersonatorHandle, setImpersonatorHandle] = useState('@fake_ananya_official');
  const [details, setDetails] = useState(
    'An unknown account copied my profile photo and is messaging my contacts asking for money and sharing false claims.'
  );
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [extraLocks, setExtraLocks] = useState<Record<string, boolean>>({
    tagApproval: true,
    waDpContactsOnly: true,
    deepfakeWatermark: false,
  });

  const handleGenerateTakedown = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/draft-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftType: 'takedown',
          category: 'Account Impersonation & Unauthorized Photo Use',
          platform,
          suspectHandle: impersonatorHandle,
          summary: details,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate takedown notice.');
      setDraft(data.draft || '');
      onShowToast('Takedown request notice ready to copy', 'verified');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate notice.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!draft) return;
    await navigator.clipboard.writeText(draft);
    onShowToast('Takedown notice copied to clipboard', 'content_copy');
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6 md:py-8 w-full flex flex-col gap-6">
      <div className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="inline-flex items-center gap-1.5 text-primary text-[11px] font-semibold mb-1">
          <span className="material-symbols-outlined text-[16px]">face</span>
          <span>Identity Shield &amp; Social Lockdown</span>
        </div>
        <h1 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
          Protect My Digital Identity
        </h1>
        <p className="text-[15px] text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
          Lock down social media visibility, stop unauthorized photo tagging, and generate formal platform takedown notices under India&apos;s IT Rules 2021.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Social Lockdown Checklist */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">lock_reset</span>
            <h2 className="text-[18px] font-semibold text-on-surface">
              Rapid Account Lockdown Checklist
            </h2>
          </div>
          <p className="text-[13px] text-on-surface-variant">
            Toggle completed protections below. Updates sync directly with your Dashboard Safety Readiness score.
          </p>

          <div className="flex flex-col gap-2.5">
            {readinessChecks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleReadinessCheck(item.id)}
                className={`p-3.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  item.completed
                    ? 'bg-emerald-50 text-emerald-950'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
              >
                <div>
                  <div className="text-[13px] font-semibold">{item.title}</div>
                  <div className="text-[12px] opacity-80">{item.subtitle}</div>
                </div>
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    item.completed ? 'text-emerald-600' : 'text-outline'
                  }`}
                >
                  {item.completed ? 'check_circle' : 'radio_button_unchecked'}
                </span>
              </button>
            ))}

            {[
              {
                key: 'tagApproval',
                title: 'Require manual approval for photo tags',
                subtitle: 'Instagram & Facebook Privacy > Tags',
              },
              {
                key: 'waDpContactsOnly',
                title: 'Restrict WhatsApp Display Photo to My Contacts',
                subtitle: 'Prevents unknown numbers from scraping your DP',
              },
              {
                key: 'deepfakeWatermark',
                title: 'Enable Login Alerts & Passkeys on Google/Meta',
                subtitle: 'Blocks SIM-swap and credential phishing attempts',
              },
            ].map((extra) => {
              const active = extraLocks[extra.key];
              return (
                <button
                  key={extra.key}
                  type="button"
                  onClick={() =>
                    setExtraLocks((prev) => ({ ...prev, [extra.key]: !prev[extra.key] }))
                  }
                  className={`p-3.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-surface-container text-on-surface'
                      : 'bg-surface-container-low hover:bg-surface-container'
                  }`}
                >
                  <div>
                    <div className="text-[13px] font-semibold">{extra.title}</div>
                    <div className="text-[12px] text-on-surface-variant">{extra.subtitle}</div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[22px] ${
                      active ? 'text-primary' : 'text-outline'
                    }`}
                  >
                    {active ? 'toggle_on' : 'toggle_off'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Impersonator Takedown Script Generator */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                gavel
              </span>
              <h2 className="text-[18px] font-semibold text-on-surface">
                Impersonator &amp; Photo Takedown Notice Generator
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-primary">IT Rules 2021</span>
          </div>

          <form onSubmit={handleGenerateTakedown} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                >
                  <option>Instagram</option>
                  <option>Facebook</option>
                  <option>WhatsApp</option>
                  <option>Telegram</option>
                  <option>X (Twitter)</option>
                  <option>LinkedIn</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">
                  Impersonating Handle or Profile URL
                </label>
                <input
                  value={impersonatorHandle}
                  onChange={(e) => setImpersonatorHandle(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">
                What happened?
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="p-3 rounded-xl bg-surface-container-low text-[14px] focus:outline-none resize-none"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[13px]">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="self-start px-5 py-2.5 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">
                {loading ? 'progress_activity' : 'edit_note'}
              </span>
              <span>
                {loading ? 'Drafting Takedown Request...' : 'Generate Platform Takedown Notice'}
              </span>
            </button>
          </form>

          {draft && (
            <div className="mt-2 p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-primary">
                  Copy-Ready Grievance Officer Notice
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyDraft()}
                  className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Copy Text</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[13px] text-on-surface leading-relaxed">
                {draft}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
