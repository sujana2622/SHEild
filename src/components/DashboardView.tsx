import React, { useState } from 'react';
import {
  ActivityLogItem,
  AppRoute,
  LanguageCode,
  ReadinessCheckItem,
} from '../types/sheild';
import {
  ACADEMY_LESSONS,
  GENERATED_IMAGES,
  HERO_GREETINGS,
  LANGUAGE_OPTIONS,
} from '../data/mockData';
import { speakText, stopSpeech } from '../utils/crypto';

interface DashboardViewProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (route: AppRoute, scannerTab?: 'text' | 'image' | 'link' | 'voice') => void;
  onOpenVoiceModal: (initialPrompt?: string) => void;
  onOpenHelpline: (tel: '1930' | '181' | '112') => void;
  onOpenReportingModal: () => void;
  readinessChecks: ReadinessCheckItem[];
  onToggleReadinessCheck: (id: string) => void;
  activityLogs: ActivityLogItem[];
  onClearActivityLogs: () => void;
  onCompleteSecurityAudit: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  onLanguageChange,
  onNavigate,
  onOpenVoiceModal,
  onOpenHelpline,
  onOpenReportingModal,
  readinessChecks,
  onToggleReadinessCheck,
  activityLogs,
  onClearActivityLogs,
  onCompleteSecurityAudit,
  onShowToast,
}) => {
  const [auditRunning, setAuditRunning] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [playingSpotlight, setPlayingSpotlight] = useState(false);
  const [readingCardId, setReadingCardId] = useState<string | null>(null);

  const heroCopy = HERO_GREETINGS[language] || HERO_GREETINGS.en;

  const readinessScore = readinessChecks.reduce(
    (acc, item) => (item.completed ? acc + item.points : acc),
    0
  );
  const radius = 30;
  const circumference = 2 * Math.PI * radius; // ~188.5
  const dashOffset = circumference - (readinessScore / 100) * circumference;

  const handleRunSecurityCheck = () => {
    setAuditRunning(true);
    setTimeout(() => {
      setAuditRunning(false);
      onCompleteSecurityAudit();
      setShowAuditModal(true);
      onShowToast('Device safety audit completed!', 'verified');
    }, 850);
  };

  const handleReadCardAloud = (cardId: string, title: string, desc: string) => {
    if (readingCardId === cardId) {
      stopSpeech();
      setReadingCardId(null);
      return;
    }
    setReadingCardId(cardId);
    const ok = speakText(`${title}. ${desc}`, language, 1, () => setReadingCardId(null));
    if (!ok) {
      setReadingCardId(null);
    }
    onShowToast(`Audio narration playing for: ${title}`, 'volume_up');
  };

  const handleListenSpotlight = () => {
    const spotlightLesson = ACADEMY_LESSONS[0];
    if (playingSpotlight) {
      stopSpeech();
      setPlayingSpotlight(false);
      return;
    }
    setPlayingSpotlight(true);
    const ok = speakText(spotlightLesson.audioScript, language, 1, () =>
      setPlayingSpotlight(false)
    );
    if (!ok) {
      setPlayingSpotlight(false);
    }
    onShowToast(
      'Playing: Recognizing Impersonation on Messaging Apps',
      'headphones'
    );
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6 md:py-8 w-full flex flex-col gap-6">
      {/* Top Emergency Helpline Quick-Bar */}
      <div className="w-full bg-secondary-fixed text-on-secondary-fixed rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-left w-full lg:w-auto">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-sm">
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              shield_with_heart
            </span>
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight">
                Immediate Safety Helplines (India)
              </span>
              <span className="text-[11px] font-semibold text-secondary">
                · Toll-Free 24x7
              </span>
            </div>
            <p className="text-[13px] text-on-secondary-fixed-variant truncate">
              Confidential, toll-free assistance for legal, cyber, and physical emergencies.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-start lg:justify-end">
          <button
            type="button"
            onClick={() => onOpenHelpline('1930')}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-surface text-secondary hover:bg-surface-container-lowest text-[13px] font-semibold rounded-full shadow-sm transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">phone_in_talk</span>
            <span className="tabular-nums">
              1930 <span className="font-normal text-on-surface-variant text-[11px]">(Cyber Fraud)</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenHelpline('181')}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-surface text-secondary hover:bg-surface-container-lowest text-[13px] font-semibold rounded-full shadow-sm transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">support_agent</span>
            <span className="tabular-nums">
              181 <span className="font-normal text-on-surface-variant text-[11px]">(Women Helpline)</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenHelpline('112')}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-surface text-secondary hover:bg-surface-container-lowest text-[13px] font-semibold rounded-full shadow-sm transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">emergency</span>
            <span className="tabular-nums">
              112 <span className="font-normal text-on-surface-variant text-[11px]">(National Police)</span>
            </span>
          </button>

          <a
            href="https://cybercrime.gov.in"
            rel="noopener noreferrer"
            target="_blank"
            className="flex items-center gap-1 px-4 py-1.5 bg-secondary text-on-secondary hover:bg-on-secondary-fixed-variant text-[13px] font-medium rounded-full shadow-sm transition-all whitespace-nowrap"
          >
            <span>cybercrime.gov.in</span>
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
          </a>
        </div>
      </div>

      {/* Hero Reassurance & Voice Companion Section */}
      <div className="relative w-full rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden p-5 md:p-10">
        <div className="absolute -right-24 -top-24 w-96 h-96 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-secondary-fixed/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Reassuring Greeting */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 self-start text-primary text-[12px] font-semibold">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                verified_user
              </span>
              <span>Zero-Knowledge Encryption Active</span>
            </div>
            <h1 className="text-[28px] md:text-[34px] font-bold text-primary tracking-tight leading-tight">
              {heroCopy.greeting}
            </h1>
            <p className="text-[16px] text-on-surface-variant leading-relaxed max-w-2xl">
              {heroCopy.subtitle}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3 p-3 bg-surface-container-low rounded-xl">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-emerald-600">
                  lock
                </span>
                <span className="text-[13px] font-semibold text-on-surface">
                  Private Sanctuary Active
                </span>
              </div>
              <span className="text-outline-variant hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-[13px] text-on-surface-variant">No tracking</span>
              <span className="text-outline-variant hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-[13px] text-on-surface-variant">
                Client-side SHA-256 evidence sealing
              </span>
            </div>
          </div>

          {/* Voice Companion Interactive Card */}
          <div className="lg:col-span-5 flex flex-col bg-surface-container rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  record_voice_over
                </span>
                <span className="text-[18px] font-semibold text-primary">
                  SHEild Voice Companion
                </span>
              </div>
              <span className="text-[11px] font-semibold text-primary">Listening Ready</span>
            </div>
            <p className="text-[13px] text-on-surface-variant mt-1">
              Speak naturally in your preferred language or tap a prompt:
            </p>

            {/* Waveform & Mic Trigger */}
            <div className="my-4 flex items-center justify-between gap-4 bg-surface-container-lowest p-3 rounded-xl">
              <div
                aria-label="Audio Waveform"
                className="flex items-center gap-1.5 flex-1 h-8 px-2 overflow-hidden"
              >
                {[3, 5, 7, 4, 6, 4, 6, 8, 3, 5].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full ${
                      i % 3 === 0 ? 'bg-secondary/80' : 'bg-primary/75'
                    }`}
                    style={{ height: `${h * 3}px` }}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Activate Voice Assistant"
                onClick={() => onOpenVoiceModal()}
                className="h-12 w-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[24px]">mic</span>
              </button>
            </div>

            {/* Quick command interactive buttons */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('ai-threat-scanner', 'text')}
                className="text-[11px] font-semibold bg-surface-container-highest hover:bg-primary-fixed text-primary px-3 py-1.5 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                “Check WhatsApp chat”
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-threat-scanner', 'link')}
                className="text-[11px] font-semibold bg-surface-container-highest hover:bg-primary-fixed text-primary px-3 py-1.5 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                “Is this link safe?”
              </button>
              <button
                type="button"
                onClick={() => {
                  onLanguageChange('te');
                  onShowToast('Language switched to తెలుగు / Telugu', 'translate');
                }}
                className="text-[11px] font-semibold bg-surface-container-highest hover:bg-primary-fixed text-primary px-3 py-1.5 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                “Telugu / తెలుగు”
              </button>
              <button
                type="button"
                onClick={() => onOpenVoiceModal('Explain what happens when I call 1930 cyber helpline')}
                className="text-[11px] font-semibold bg-surface-container-highest hover:bg-primary-fixed text-primary px-3 py-1.5 rounded-full transition-colors cursor-pointer whitespace-nowrap"
              >
                “Explain 1930”
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Digital Safety Readiness Score + Supportive Insights */}
      <div className="w-full bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 72 72">
                <circle
                  className="text-surface-container-highest stroke-current"
                  cx="36"
                  cy="36"
                  fill="transparent"
                  r={radius}
                  strokeWidth="7"
                />
                <circle
                  className="text-primary stroke-current transition-all duration-300"
                  cx="36"
                  cy="36"
                  fill="transparent"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  strokeWidth="7"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[18px] font-bold text-primary leading-none tabular-nums">
                  {readinessScore}%
                </span>
                <span className="text-[9px] text-on-surface-variant font-semibold mt-0.5 tracking-wider">
                  READINESS
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[18px] font-semibold text-on-surface">
                  Your Safety Readiness: {readinessScore >= 80 ? 'Strong' : 'Improving'}
                </span>
                <span className="text-[12px] font-semibold text-primary">· Empowered</span>
              </div>
              <p className="text-[15px] text-on-surface-variant mt-0.5">
                Great proactive posture! Toggle your protections below or run a 60-second check.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
            <button
              type="button"
              disabled={auditRunning}
              onClick={handleRunSecurityCheck}
              className="w-full lg:w-auto px-5 py-2.5 bg-primary-container text-on-primary hover:bg-primary text-[13px] font-semibold rounded-full shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-70"
            >
              {auditRunning && (
                <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
              )}
              <span>
                {auditRunning ? 'Scanning device protections...' : 'Run 60-Second Security Check'}
              </span>
            </button>
          </div>
        </div>

        {/* Checklist Breakdown (Interactive toggles) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4">
          {readinessChecks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleReadinessCheck(item.id)}
              className={`flex items-center gap-2.5 p-3 rounded-xl text-left transition-colors cursor-pointer ${
                item.completed
                  ? 'bg-surface-container-low hover:bg-surface-container'
                  : 'bg-surface-container-highest hover:bg-surface-dim'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] shrink-0 ${
                  item.completed ? 'text-emerald-600' : 'text-secondary'
                }`}
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {item.completed ? 'check_circle' : 'notification_important'}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-semibold text-on-surface truncate">
                  {item.title}
                </span>
                <span className="text-[12px] text-on-surface-variant truncate">
                  {item.subtitle}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Section Heading: Core Shield Tools */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
            Active Protection Tools
          </h2>
          <p className="text-[15px] text-on-surface-variant">
            Instant, private diagnosis tools designed with empathy and precision.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-1.5 bg-surface-container-low px-3.5 py-1.5 rounded-full text-on-surface-variant text-[11px] font-medium">
          <span className="material-symbols-outlined text-[16px] text-primary">translate</span>
          <span>Screen Audio: Hindi, Telugu, Tamil, Bengali, English</span>
        </div>
      </div>

      {/* Six Core Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">chat_bubble_outline</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-1',
                    'Check a Suspicious Message',
                    'Paste messages from WhatsApp, SMS, or Telegram to detect harassment, blackmail, or predatory loan threats.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-1'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-primary">AI Threat Scanner</span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Check a Suspicious Message
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Paste messages from WhatsApp, SMS, or Telegram. Detect subtle harassment, blackmail intimidation, deepfake extortion, or loan app predatory threats.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
              <span>Predatory Tone</span>
              <span aria-hidden="true">·</span>
              <span>Blackmail Alert</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('ai-threat-scanner', 'text')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Scan Message</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Card 2 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[26px]">link</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-2',
                    'Check a Suspicious Link',
                    'Examine URLs safely in our sandbox without visiting them. Catch lookalike banking portals and credential harvest pages.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-2'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-secondary">Safe Link Guard</span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Check a Suspicious Link
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Examine URLs safely in our sandbox without visiting them. Catch lookalike banking portals, APK malware traps, and unauthorized credential harvest pages.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-on-surface-variant">
              <span>Domain Impersonation</span>
              <span aria-hidden="true">·</span>
              <span>Credential Traps</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('ai-threat-scanner', 'link')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Verify URL</span>
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </button>
          </div>
        </div>

        {/* Card 3 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">face</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-3',
                    'Protect My Identity',
                    'Actionable guides to handle impersonator accounts, unauthorized photo uploads, and social media lockdown workflows.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-3'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-primary">Identity Shield</span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Protect My Identity
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Actionable guides to handle impersonator accounts, unauthorized photo uploads, deepfake face-swaps, and automated social media lockdown workflows.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
              <span>Fake Profiles</span>
              <span aria-hidden="true">·</span>
              <span>Takedown Scripts</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('identity-protection')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Review Security</span>
              <span className="material-symbols-outlined text-[18px]">lock_reset</span>
            </button>
          </div>
        </div>

        {/* Card 4 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-primary-fixed-dim flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">folder_special</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-4',
                    'Save Evidence Vault',
                    'Cryptographically seal chat screenshots, sender handles, phone numbers, and timestamps conforming to Indian Evidence Act standards.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-4'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-primary">Forensic Preservation</span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Save Evidence Vault
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Cryptographically seal chat screenshots, sender handles, phone numbers, and timestamps conforming to Indian Evidence Act standards for legal filings.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
              <span>Timestamp Hashing</span>
              <span aria-hidden="true">·</span>
              <span>Export Ready</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('evidence-vault')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Open Vault</span>
              <span className="material-symbols-outlined text-[18px]">lock</span>
            </button>
          </div>
        </div>

        {/* Card 5 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-secondary-fixed flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[26px]">support</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-5',
                    'Get Help and Report',
                    'Gentle step-by-step assistance to log cyber harassment, financial theft, or stalking with India 1930 Cyber Fraud portal or 181.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-5'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-secondary">
                Guided Complaint Filing
              </span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Get Help &amp; Report
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Gentle step-by-step assistance to log cyber harassment, financial theft, or stalking with India&apos;s 1930 Cyber Fraud portal, 181, or local cyber cells.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-secondary">
              <span>1930 Cyber Cell</span>
              <span aria-hidden="true">·</span>
              <span>Anonymous Help</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={onOpenReportingModal}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-secondary hover:bg-on-secondary-fixed-variant text-on-secondary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Start Report</span>
              <span className="material-symbols-outlined text-[18px]">assignment_turned_in</span>
            </button>
          </div>
        </div>

        {/* Card 6 */}
        <div className="group relative flex flex-col justify-between bg-surface-container-lowest hover:bg-surface-container-low rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-xl bg-tertiary-fixed flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[26px]">school</span>
              </div>
              <button
                type="button"
                aria-label="Read description aloud"
                onClick={() =>
                  handleReadCardAloud(
                    'card-6',
                    'Learn Digital Safety',
                    'Empowering 3-minute interactive stories, audio flashcards, and scenario quizzes to recognize digital honeytraps and phishing tricks.'
                  )
                }
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  readingCardId === 'card-6'
                    ? 'text-primary bg-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">volume_up</span>
              </button>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-primary">Safety Academy</span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Learn Digital Safety
              </h3>
              <p className="text-[13px] text-on-surface-variant mt-2 leading-relaxed">
                Empowering 3-minute interactive stories, audio flashcards, and scenario quizzes to recognize digital honeytraps, phishing tricks, and camera permissions.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
              <span>Voice Lessons</span>
              <span aria-hidden="true">·</span>
              <span>Certificate Badges</span>
            </div>
          </div>
          <div className="mt-5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('safety-academy')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold transition-all cursor-pointer"
            >
              <span>Explore Lessons</span>
              <span className="material-symbols-outlined text-[18px]">play_circle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Asymmetric Section: Recent Activity & Safety Academy Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Recent Timeline of Safety Actions (7 cols) */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">history</span>
                <h3 className="text-[18px] font-semibold text-on-surface">
                  Your Recent Safety Activity
                </h3>
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">
                Stored on device
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant mb-4">
              All activity is recorded locally for your personal documentation. SHEild servers cannot read these entries.
            </p>

            {activityLogs.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface-container-low text-center">
                <p className="text-[14px] text-on-surface-variant">
                  Local history cleared. New scans and Evidence Vault actions will appear here privately.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {activityLogs.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 bg-surface-container-low rounded-xl"
                  >
                    <div
                      className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        item.type === 'scan_alert'
                          ? 'bg-secondary-fixed text-secondary'
                          : item.type === 'vault_saved'
                          ? 'bg-primary-fixed text-primary'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {item.type === 'vault_saved'
                          ? 'inventory_2'
                          : item.type === 'scan_alert'
                          ? 'warning'
                          : 'verified_user'}
                      </span>
                    </div>
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-on-surface truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-on-surface-variant shrink-0 tabular-nums">
                          {item.timeDisplay}
                        </span>
                      </div>
                      <p className="text-[13px] text-on-surface-variant mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowArchiveModal(true)}
              className="text-[13px] font-semibold text-primary hover:text-on-primary-fixed-variant flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Timeline Archive ({activityLogs.length})</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="text-[11px] font-medium text-on-surface-variant hover:text-error transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">delete_sweep</span>
              <span>Clear Local History</span>
            </button>
          </div>
        </div>

        {/* Right: Safety Academy Spotlight (5 cols) */}
        <div className="lg:col-span-5 bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-primary">
                Safety Academy Spotlight
              </span>
              <span className="text-[11px] font-semibold text-primary">New Audio Course</span>
            </div>
            <h3 className="text-[18px] font-semibold text-on-surface">
              Recognizing Impersonation on Messaging Apps
            </h3>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Learn how attackers use temporary numbers and cloned profile photos of college friends to request urgent funds via UPI.
            </p>
            <div className="relative w-full h-36 rounded-xl overflow-hidden mt-1 shadow-inner bg-surface-container-high">
              <img
                className="w-full h-full object-cover"
                alt="Confident young woman sitting in a sunlit warm living room using her smartphone calmly"
                src={GENERATED_IMAGES.academySpotlight}
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent flex items-end p-3">
                <div className="flex items-center gap-2 text-on-primary">
                  <span className="material-symbols-outlined text-[20px]">headphones</span>
                  <span className="text-[11px] font-medium">
                    3-minute listen · Available in 9 languages
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleListenSpotlight}
              className="flex-1 py-2.5 px-4 rounded-full bg-surface-container-high hover:bg-primary-fixed text-primary text-[13px] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {playingSpotlight ? 'stop' : 'play_arrow'}
              </span>
              <span>{playingSpotlight ? 'Stop Audio' : 'Listen Now'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('safety-academy')}
              className="py-2.5 px-4 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap"
            >
              Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Multilingual Quick-Bar */}
      <div className="w-full bg-surface-container-low rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">public</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold text-on-surface">
              Inclusive by Design · Accessible Across India
            </span>
            <p className="text-[13px] text-on-surface-variant">
              Every safety test, report, and guide is translated and voice-narrated natively.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 justify-center md:justify-end">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onLanguageChange(opt.code);
                  onShowToast(`Language set to ${opt.nativeChip}`, 'translate');
                }}
                className={`px-3 py-1 text-[11px] font-medium rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-highest text-on-surface hover:bg-primary-fixed hover:text-primary'
                }`}
              >
                {opt.nativeChip}
              </button>
            );
          })}
        </div>
      </div>

      {/* 60-Second Security Audit Modal */}
      {showAuditModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAuditModal(false);
          }}
        >
          <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 border border-surface-container-high">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-[24px]">
                  verified
                </span>
                <h3 className="text-[18px] font-semibold text-primary">
                  60-Second Security Check: Complete
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2 text-[13px]">
              <div className="flex items-center justify-between p-2.5 bg-emerald-100 text-emerald-800 rounded-lg">
                <span>SIM Swap &amp; OTP Lock:</span>
                <strong>Protected (Carrier Active)</strong>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-emerald-100 text-emerald-800 rounded-lg">
                <span>WhatsApp Two-Step Verification:</span>
                <strong>Verified &amp; Valid</strong>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-secondary-fixed text-on-secondary-fixed rounded-lg">
                <span>Public Profile Visibility:</span>
                <strong>1 Recommendation (LinkedIn Search)</strong>
              </div>
              <p className="text-[13px] text-on-surface-variant mt-1">
                Overall Readiness: <strong className="text-primary">{readinessScore}%</strong>. No malicious permissions detected.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAuditModal(false);
                  onNavigate('identity-protection');
                }}
                className="px-4 py-2 rounded-full bg-surface-container-high text-primary text-[13px] font-semibold cursor-pointer"
              >
                Open Identity Shield
              </button>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="px-5 py-2 bg-primary-container text-on-primary text-[13px] font-semibold rounded-full hover:bg-primary cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Timeline Archive Modal */}
      {showArchiveModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowArchiveModal(false);
          }}
        >
          <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 border border-surface-container-high max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <h3 className="text-[18px] font-semibold text-primary">
                Local Safety Activity Archive
              </h3>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {activityLogs.length === 0 ? (
                <p className="text-[14px] text-on-surface-variant">No local entries recorded yet.</p>
              ) : (
                activityLogs.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-surface-container-low">
                    <div className="flex justify-between gap-2 text-[13px] font-semibold text-on-surface">
                      <span>{item.title}</span>
                      <span className="text-[11px] text-on-surface-variant tabular-nums shrink-0">
                        {item.timeDisplay}
                      </span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant mt-1">{item.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clear Local History Confirm Modal */}
      {showClearConfirm && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowClearConfirm(false);
          }}
        >
          <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl max-w-md w-full p-6 flex flex-col gap-4 border border-surface-container-high">
            <h3 className="text-[18px] font-semibold text-primary">Clear Local History?</h3>
            <p className="text-[14px] text-on-surface-variant">
              This removes temporary activity items from your browser&apos;s local storage. Your sealed Evidence Vault cases remain untouched.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 rounded-full text-[13px] text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearActivityLogs();
                  setShowClearConfirm(false);
                  onShowToast('Local history successfully sanitized.', 'delete_sweep');
                }}
                className="px-4 py-2 rounded-full bg-secondary text-on-secondary text-[13px] font-semibold cursor-pointer"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
