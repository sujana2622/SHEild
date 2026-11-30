import React, { useEffect, useState } from 'react';
import { LanguageCode, VaultIncident } from '../types/sheild';

interface ReportingHelpViewProps {
  language: LanguageCode;
  prefilledIncident: VaultIncident | null;
  onOpenHelpline: (tel: '1930' | '181' | '112') => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const ReportingHelpView: React.FC<ReportingHelpViewProps> = ({
  language,
  prefilledIncident,
  onOpenHelpline,
  onShowToast,
}) => {
  const [category, setCategory] = useState('Women / Child Related Online Cyber Crime');
  const [platform, setPlatform] = useState('Instagram Direct Message');
  const [suspectHandle, setSuspectHandle] = useState('');
  const [incidentDate, setIncidentDate] = useState('Recent');
  const [evidenceHash, setEvidenceHash] = useState('');
  const [summary, setSummary] = useState('');
  const [generatedDraft, setGeneratedDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledIncident) {
      setPlatform(prefilledIncident.platform);
      setSuspectHandle(prefilledIncident.targetHandleOrSender);
      setIncidentDate(prefilledIncident.timestampDisplay);
      setEvidenceHash(prefilledIncident.sha256Hash);
      setSummary(prefilledIncident.summaryText);
      if (prefilledIncident.category === 'financial_scam') {
        setCategory('Online Financial Fraud (UPI / Bank)');
      } else if (prefilledIncident.category === 'impersonation') {
        setCategory('Deepfake / Morphing / Identity Impersonation');
      } else {
        setCategory('Cyber Bullying / Stalking / Blackmail');
      }
    }
  }, [prefilledIncident]);

  const handleGenerateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/draft-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draftType: 'cybercrime',
          category,
          platform,
          suspectHandle,
          incidentDate,
          summary,
          evidenceHash,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate complaint draft.');
      setGeneratedDraft(data.draft || '');
      onShowToast('Formal cybercrime complaint draft generated', 'assignment_turned_in');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to draft complaint.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedDraft) return;
    await navigator.clipboard.writeText(generatedDraft);
    onShowToast('Complaint narrative copied to clipboard', 'content_copy');
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6 md:py-8 w-full flex flex-col gap-6">
      <div className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-secondary text-[11px] font-semibold mb-1">
            <span className="material-symbols-outlined text-[16px]">support_agent</span>
            <span>Guided Complaint Filing &amp; Support</span>
          </div>
          <h1 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
            Reporting &amp; Official Help
          </h1>
          <p className="text-[15px] text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
            Structure a factual, calm complaint narrative ready for India&apos;s National Cyber Crime Reporting Portal (cybercrime.gov.in) or call 1930 / 181 anytime.
          </p>
        </div>

        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-3 rounded-full bg-secondary hover:bg-on-secondary-fixed-variant text-on-secondary text-[13px] font-semibold flex items-center gap-2 shrink-0 whitespace-nowrap shadow-sm"
        >
          <span>Open cybercrime.gov.in</span>
          <span className="material-symbols-outlined text-[18px]">open_in_new</span>
        </a>
      </div>

      {/* Helplines Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onOpenHelpline('1930')}
          className="bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-5 shadow-sm text-left transition-colors cursor-pointer"
        >
          <div className="text-[26px] font-bold text-primary tabular-nums">1930</div>
          <div className="text-[14px] font-semibold text-on-surface mt-0.5">
            National Cyber Fraud &amp; Threat Helpline
          </div>
          <p className="text-[12px] text-on-surface-variant mt-1">
            24x7 toll-free reporting for financial cyber fraud, extortion links, and UPI scams.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenHelpline('181')}
          className="bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-5 shadow-sm text-left transition-colors cursor-pointer"
        >
          <div className="text-[26px] font-bold text-secondary tabular-nums">181</div>
          <div className="text-[14px] font-semibold text-on-surface mt-0.5">
            Women Helpline (24x7)
          </div>
          <p className="text-[12px] text-on-surface-variant mt-1">
            Confidential support, trauma counseling, and police/legal aid connection for women.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenHelpline('112')}
          className="bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-5 shadow-sm text-left transition-colors cursor-pointer"
        >
          <div className="text-[26px] font-bold text-on-surface tabular-nums">112</div>
          <div className="text-[14px] font-semibold text-on-surface mt-0.5">
            National Emergency Response
          </div>
          <p className="text-[12px] text-on-surface-variant mt-1">
            Immediate physical safety or emergency police dispatch across all Indian states.
          </p>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Complaint Narrative Builder */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-[18px] font-semibold text-primary">
            Guided Cyber Complaint Narrative Builder
          </h2>
          {prefilledIncident && (
            <div className="p-3 rounded-xl bg-primary-fixed/60 text-primary text-[12px] font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">folder_special</span>
              <span>
                Attached Evidence Vault Case: <strong>{prefilledIncident.caseId}</strong>
              </span>
            </div>
          )}

          <form onSubmit={handleGenerateComplaint} className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">
                  Complaint Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                >
                  <option>Women / Child Related Online Cyber Crime</option>
                  <option>Cyber Bullying / Stalking / Blackmail</option>
                  <option>Online Financial Fraud (UPI / Bank)</option>
                  <option>Deepfake / Morphing / Identity Impersonation</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">Platform</label>
                <input
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">
                  Suspect Handle / Phone / UPI ID
                </label>
                <input
                  value={suspectHandle}
                  onChange={(e) => setSuspectHandle(e.target.value)}
                  placeholder="e.g., @unknown_bot_9291 or +91..."
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">
                  Date &amp; Time Observed
                </label>
                <input
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">
                Describe what happened in your own words
              </label>
              <textarea
                required
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Write calmly what occurred, what demands were made, or any transaction IDs..."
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
                {loading ? 'progress_activity' : 'description'}
              </span>
              <span>
                {loading ? 'Preparing Narrative...' : 'Generate Structured Complaint Narrative'}
              </span>
            </button>
          </form>

          {generatedDraft && (
            <div className="mt-2 p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-primary">
                  Ready for cybercrime.gov.in
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Copy Narrative</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[13px] text-on-surface leading-relaxed">
                {generatedDraft}
              </pre>
            </div>
          )}
        </div>

        {/* Right: Legal Rights Reference */}
        <div className="lg:col-span-5 bg-surface-container-low rounded-2xl p-6 flex flex-col gap-3.5">
          <h2 className="text-[18px] font-semibold text-primary">
            Your Digital Rights in India
          </h2>
          <div className="p-3.5 bg-surface-container-lowest rounded-xl">
            <div className="text-[13px] font-semibold text-on-surface">
              Anonymous Women &amp; Child Cyber Reporting
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1">
              On cybercrime.gov.in, you can select &ldquo;Report Anonymously&rdquo; under the Women/Children section without sharing personal details publicly.
            </p>
          </div>
          <div className="p-3.5 bg-surface-container-lowest rounded-xl">
            <div className="text-[13px] font-semibold text-on-surface">
              IT Act Section 66E &amp; Section 67
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1">
              Sharing private or morphed imagery without consent is a punishable criminal offence. Platforms must remove flagged content within 24 hours under IT Rules 2021.
            </p>
          </div>
          <div className="p-3.5 bg-surface-container-lowest rounded-xl">
            <div className="text-[13px] font-semibold text-on-surface">
              Right to Female Officer &amp; Zero FIR
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1">
              You may file a Zero FIR at any police station regardless of jurisdiction and request a female officer to record your statement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
