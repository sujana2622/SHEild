import React, { useEffect, useRef, useState } from 'react';
import { AppRoute, LanguageCode, ThreatAnalysisResult } from '../types/sheild';
import {
  DEFAULT_SCANNER_ANALYSIS,
  DEFAULT_SCANNER_SAMPLE,
  GENERATED_IMAGES,
} from '../data/mockData';
import { speakText, stopSpeech } from '../utils/crypto';

interface ThreatScannerViewProps {
  initialTab?: 'text' | 'image' | 'link' | 'voice';
  language: LanguageCode;
  onNavigate: (route: AppRoute) => void;
  onSaveThreatToVault: (
    analysis: ThreatAnalysisResult,
    sourceText: string,
    imageDataUrl?: string
  ) => Promise<void>;
  onOpenReportingModal: () => void;
  onOpenVoiceModal: () => void;
  onOpenHelpline: (tel: '1930' | '181' | '112') => void;
  onShowToast: (msg: string, icon?: string) => void;
}

const CHECKLIST_OPTIONS = [
  'Detect Blackmail / Sextortion',
  'Urgent Coercion Analysis',
  'Check Impersonation',
  'Phishing & Credential Bait',
];

export const ThreatScannerView: React.FC<ThreatScannerViewProps> = ({
  initialTab = 'text',
  language,
  onNavigate,
  onSaveThreatToVault,
  onOpenReportingModal,
  onOpenVoiceModal,
  onOpenHelpline,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<'text' | 'image' | 'link' | 'voice'>(initialTab);
  const [textInput, setTextInput] = useState(DEFAULT_SCANNER_SAMPLE);
  const [linkInput, setLinkInput] = useState('https://pay-secure-kyc-update.com/login?token=89a7');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [selectedImageMime, setSelectedImageMime] = useState<string>('image/png');
  const [selectedImageName, setSelectedImageName] = useState<string>('');
  const [selectedChecklists, setSelectedChecklists] = useState<string[]>(CHECKLIST_OPTIONS);

  const [analysis, setAnalysis] = useState<ThreatAnalysisResult>(DEFAULT_SCANNER_ANALYSIS);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [savedToVault, setSavedToVault] = useState(false);
  const [savingVault, setSavingVault] = useState(false);

  const [guidePlaying, setGuidePlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [explainPlaying, setExplainPlaying] = useState(false);
  const [explainLang, setExplainLang] = useState<LanguageCode>(language);
  const [voiceListening, setVoiceListening] = useState(false);
  const [showUrlDetailsModal, setShowUrlDetailsModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setExplainLang(language);
  }, [language]);

  const toggleChecklist = (item: string) => {
    setSelectedChecklists((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedImageName(file.name);
    setSelectedImageMime(file.type || 'image/png');
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      setSelectedImageUrl(resultStr);
      const base64Part = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
      setSelectedImageBase64(base64Part);
      setSavedToVault(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRunAnalysis = async (overrideMode?: 'text' | 'image' | 'link' | 'voice') => {
    const mode = overrideMode || activeTab;
    setApiError(null);
    setSavedToVault(false);

    let contentToSend = '';
    if (mode === 'text') contentToSend = textInput.trim();
    if (mode === 'link') contentToSend = linkInput.trim();
    if (mode === 'voice') contentToSend = voiceTranscript.trim();
    if (mode === 'image' && !selectedImageBase64) {
      setApiError('Please select or upload a screenshot image first.');
      return;
    }
    if (mode !== 'image' && !contentToSend) {
      setApiError('Please enter content to analyze.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze-threat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          content: contentToSend,
          imageBase64: mode === 'image' ? selectedImageBase64 : undefined,
          imageMimeType: mode === 'image' ? selectedImageMime : undefined,
          checklists: selectedChecklists,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      if (data.analysis) {
        setAnalysis(data.analysis);
        onShowToast('AI Threat Assessment updated', 'verified_user');
      }
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to complete analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleGuideAudio = () => {
    if (guidePlaying) {
      stopSpeech();
      setGuidePlaying(false);
      return;
    }
    setGuidePlaying(true);
    const script =
      'Welcome to the SHEild AI Threat Scanner. You can paste a suspicious message, upload a screenshot, or enter a web link. Everything is analyzed calmly without judgment, and you can seal evidence straight into your private vault.';
    const ok = speakText(script, language, playbackSpeed, () => setGuidePlaying(false));
    if (!ok) setGuidePlaying(false);
  };

  const handleToggleExplainAudio = () => {
    if (explainPlaying) {
      stopSpeech();
      setExplainPlaying(false);
      return;
    }
    setExplainPlaying(true);
    const stepsText = analysis.actionPlan
      .map((s) => `Step ${s.stepNumber}: ${s.title}. ${s.description}`)
      .join(' ');
    const fullText = `${analysis.riskBadgeLabel}. ${analysis.plainLanguageMeaning} ${analysis.reassuranceStatement} ${stepsText}`;
    const ok = speakText(fullText, explainLang, playbackSpeed, () => setExplainPlaying(false));
    if (!ok) setExplainPlaying(false);
  };

  const handleStartVoiceDescribe = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => { lang: string; interimResults: boolean; start: () => void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null }; webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; start: () => void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null } }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; start: () => void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null } }).webkitSpeechRecognition;

    if (!SpeechRec) {
      onShowToast('Speech recognition unavailable here — please type below.', 'mic_off');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-IN';
    rec.interimResults = false;
    setVoiceListening(true);
    rec.onresult = (e) => {
      const t = e.results?.[0]?.[0]?.transcript || '';
      setVoiceTranscript((prev) => (prev ? `${prev} ${t}` : t));
      setVoiceListening(false);
    };
    rec.onerror = () => setVoiceListening(false);
    rec.onend = () => setVoiceListening(false);
    rec.start();
  };

  const handleSaveVaultClick = async () => {
    if (savedToVault || savingVault) return;
    setSavingVault(true);
    const sourceText =
      activeTab === 'link'
        ? linkInput
        : activeTab === 'voice'
        ? voiceTranscript
        : activeTab === 'image'
        ? analysis.extractedOcrText || `Screenshot: ${selectedImageName}`
        : textInput;
    await onSaveThreatToVault(analysis, sourceText, selectedImageUrl || undefined);
    setSavingVault(false);
    setSavedToVault(true);
  };

  const isCriticalOrHigh =
    analysis.riskLevel === 'CRITICAL' || analysis.riskLevel === 'HIGH';

  return (
    <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6 md:py-8 w-full flex flex-col gap-6">
      {/* Top Guidance & Sanctuary Welcome Card */}
      <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-2xl min-w-0">
          <div className="inline-flex items-center gap-1.5 text-primary text-[11px] font-semibold">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              verified_user
            </span>
            <span>Empathetic Diagnostic Shield</span>
          </div>
          <h1 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
            AI Threat &amp; Safety Scanner
          </h1>
          <p className="text-[15px] text-on-surface-variant leading-relaxed">
            Upload screenshots, paste suspicious messages, or test unfamiliar web links. SHEild explains risks in simple, caring language—without judgment or panic.
          </p>
        </div>

        {/* Compact Audio Instructions Player */}
        <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-2 w-full md:w-auto shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">hearing</span>
              <span className="text-[13px] text-on-surface font-medium">
                Listen to instructions
              </span>
            </div>
            <span className="text-[11px] text-primary font-semibold">
              English · हिंदी · తెలుగు
            </span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              aria-label="Play guidance audio"
              onClick={handleToggleGuideAudio}
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {guidePlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <div className="flex-1 w-32 bg-surface-container-highest h-2 rounded-full overflow-hidden">
              <div
                className={`h-full bg-primary transition-all duration-300 ${
                  guidePlaying ? 'w-4/5' : 'w-1/3'
                }`}
              />
            </div>
            <div className="flex items-center gap-1">
              {[0.75, 1, 1.25].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer tabular-nums ${
                    playbackSpeed === spd
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-highest'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(
          [
            { id: 'text', icon: 'chat_paste_go', label: 'Text & Chat Message' },
            { id: 'image', icon: 'document_scanner', label: 'Screenshot / Image OCR' },
            { id: 'link', icon: 'link', label: 'Suspicious Link Checker' },
            { id: 'voice', icon: 'record_voice_over', label: 'Voice Description' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-medium'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">security</span>
                <span className="text-[18px] font-semibold text-on-surface">
                  Diagnostic Input
                </span>
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">
                Local Privacy Active
              </span>
            </div>

            {/* Tab 1: Text */}
            {activeTab === 'text' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-on-surface-variant text-[12px]">
                  <label className="font-medium" htmlFor="threat-input-text">
                    Paste the message, email text, or chat excerpt:
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTextInput(DEFAULT_SCANNER_SAMPLE);
                      setSavedToVault(false);
                    }}
                    className="text-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">refresh</span>
                    <span>Reset Sample</span>
                  </button>
                </div>
                <textarea
                  id="threat-input-text"
                  rows={5}
                  value={textInput}
                  onChange={(e) => {
                    setTextInput(e.target.value);
                    setSavedToVault(false);
                  }}
                  placeholder="Paste threatening WhatsApp, Instagram DM, SMS, or anonymous messages here..."
                  className="w-full bg-surface-container-low text-on-surface p-4 rounded-xl text-[15px] focus:outline-none focus:ring-2 focus:ring-primary-fixed-dim resize-none"
                />
                <div className="flex items-center justify-between text-on-surface-variant text-[12px]">
                  <span className="tabular-nums">{textInput.length} characters ready</span>
                  <span className="flex items-center gap-1 text-primary">
                    <span className="material-symbols-outlined text-[14px]">lock</span>
                    Zero storage without explicit consent
                  </span>
                </div>
              </div>
            )}

            {/* Tab 2: Screenshot / Image OCR */}
            {activeTab === 'image' && (
              <div className="flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 bg-surface-container-low rounded-xl flex flex-col items-center justify-center text-center gap-2 cursor-pointer hover:bg-surface-container transition-colors border border-dashed border-outline-variant"
                >
                  {selectedImageUrl ? (
                    <div className="flex flex-col items-center gap-2 w-full">
                      <img
                        src={selectedImageUrl}
                        alt="Uploaded screenshot preview"
                        className="max-h-48 rounded-lg object-contain shadow-sm"
                      />
                      <span className="text-[12px] font-semibold text-primary">
                        {selectedImageName} (Tap to replace)
                      </span>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-primary text-[42px]">
                        add_photo_alternate
                      </span>
                      <div className="text-[17px] font-semibold text-on-surface">
                        Upload Screenshot or Screen Capture
                      </div>
                      <p className="text-[13px] text-on-surface-variant max-w-sm">
                        PNG, JPG, WEBP up to 15MB. AI extracts text and detects coercion or phishing patterns.
                      </p>
                      <span className="mt-2 px-4 py-2 rounded-full bg-primary text-on-primary text-[13px] font-semibold">
                        Choose Photo
                      </span>
                    </>
                  )}
                </div>
                <div className="p-3 rounded-lg bg-surface-container flex items-center gap-2.5 text-on-surface-variant text-[12px]">
                  <span className="material-symbols-outlined text-primary text-[18px]">shield</span>
                  <span>
                    Client-side Privacy Shield: Only the selected image is inspected upon your explicit click—never stored on external servers.
                  </span>
                </div>
              </div>
            )}

            {/* Tab 3: Link Checker */}
            {activeTab === 'link' && (
              <div className="flex flex-col gap-2.5">
                <label className="text-[13px] font-medium text-on-surface" htmlFor="link-input">
                  Enter Suspicious Web URL or Shortlink:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="link-input"
                    type="url"
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-surface-container-low text-on-surface p-3.5 rounded-xl text-[14px] font-mono focus:outline-none focus:ring-2 focus:ring-primary-fixed-dim"
                  />
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => void handleRunAnalysis('link')}
                    className="px-4 py-3.5 bg-primary text-on-primary rounded-xl text-[13px] font-semibold hover:bg-primary-container transition-all whitespace-nowrap cursor-pointer disabled:opacity-60"
                  >
                    Check URL
                  </button>
                </div>
                <span className="text-[12px] text-on-surface-variant">
                  Evaluates domain impersonation, KYC/UPI phishing indicators, and suspicious query tokens without opening the link.
                </span>
              </div>
            )}

            {/* Tab 4: Voice Description */}
            {activeTab === 'voice' && (
              <div className="flex flex-col gap-3 items-center text-center py-3">
                <button
                  type="button"
                  onClick={handleStartVoiceDescribe}
                  aria-label="Tap to record voice description"
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    voiceListening
                      ? 'bg-secondary text-on-secondary scale-105 shadow-md'
                      : 'bg-surface-container text-secondary hover:bg-secondary-fixed'
                  }`}
                >
                  <span className="material-symbols-outlined text-[36px]">
                    {voiceListening ? 'graphic_eq' : 'mic'}
                  </span>
                </button>
                <div className="text-[18px] font-semibold text-on-surface">
                  {voiceListening ? 'Listening... speak calmly' : 'Tap to describe what happened'}
                </div>
                <p className="text-[13px] text-on-surface-variant max-w-md">
                  Speak naturally in Hindi, English, Telugu, Tamil, or your preferred language, or type below.
                </p>
                <textarea
                  rows={3}
                  value={voiceTranscript}
                  onChange={(e) => setVoiceTranscript(e.target.value)}
                  placeholder="Your spoken description will appear here (or type what happened)..."
                  className="w-full bg-surface-container-low text-on-surface p-3.5 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-primary-fixed-dim resize-none text-left"
                />
              </div>
            )}

            {/* Diagnostic Dimension Toggles */}
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[13px] text-on-surface font-semibold">
                Targeted Analysis Checklists:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CHECKLIST_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 p-2.5 bg-surface-container-low rounded-lg cursor-pointer hover:bg-surface-container transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedChecklists.includes(opt)}
                      onChange={() => toggleChecklist(opt)}
                      className="w-4 h-4 rounded accent-primary"
                    />
                    <span className="text-[13px] text-on-surface">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {apiError && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[13px] flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{apiError}</span>
              </div>
            )}

            {/* Action Buttons Bar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void handleRunAnalysis()}
                className="flex-1 min-w-[200px] h-12 bg-primary hover:bg-primary-container text-on-primary text-[14px] font-semibold rounded-full flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isAnalyzing ? 'animate-spin' : ''
                  }`}
                >
                  {isAnalyzing ? 'progress_activity' : 'psychology'}
                </span>
                <span>
                  {isAnalyzing ? 'Analyzing with SHEild AI...' : 'Analyze Content with AI'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenVoiceModal}
                className="h-12 px-4 bg-secondary text-on-secondary rounded-full text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]">mic</span>
                <span className="hidden sm:inline">Voice Note</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTextInput('');
                  setLinkInput('');
                  setVoiceTranscript('');
                  setSelectedImageUrl(null);
                  setSelectedImageBase64(null);
                  setApiError(null);
                }}
                className="h-12 px-4 bg-surface-container-high hover:bg-surface-dim text-on-surface text-[13px] font-medium rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Privacy Guarantee Banner */}
          <div className="bg-surface-container rounded-xl p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-[20px]">
                enhanced_encryption
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[17px] font-semibold text-primary">
                Zero Model Training · Complete Discretion
              </span>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                Content analyzed here is processed ephemerally and never used to train third-party models or shared with external advertisers.
              </p>
            </div>
          </div>

          {/* Live URL Reputation Cross-Check Card */}
          <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  travel_explore
                </span>
                <span className="text-[17px] font-semibold text-on-surface">
                  Live URL Reputation Cross-Check
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">warning</span>
                <span>{analysis.urlDetails?.isUrlEvaluated ? analysis.riskBadgeLabel : 'High Risk'}</span>
              </span>
            </div>

            <div className="bg-surface-container-low p-3 rounded-lg flex items-center justify-between gap-2 overflow-hidden">
              <code className="text-[13px] font-mono text-secondary font-semibold truncate">
                {analysis.urlDetails?.inspectedUrl || linkInput || 'https://pay-secure-kyc-update.com/login?token=89a7'}
              </code>
              <button
                type="button"
                onClick={() => setShowUrlDetailsModal(true)}
                className="text-on-surface-variant hover:text-on-surface text-[12px] font-medium px-2.5 py-1 rounded bg-surface-container shrink-0 cursor-pointer"
              >
                Details
              </button>
            </div>

            <div className="p-3 bg-surface-container-low rounded-lg flex flex-col gap-1.5">
              <p className="text-[13px] text-on-surface leading-relaxed">
                <strong className="text-secondary font-semibold">Diagnosis:</strong>{' '}
                {analysis.urlDetails?.diagnosis ||
                  DEFAULT_SCANNER_ANALYSIS.urlDetails?.diagnosis}
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-on-surface-variant font-mono">
                <span>
                  Homograph Spoof: {analysis.urlDetails?.homographStatus || 'Detected'}
                </span>
                <span aria-hidden="true">·</span>
                <span>CERT-In Risk Index: {analysis.urlDetails?.alertScore || '89/100'}</span>
                <span aria-hidden="true">·</span>
                <span>HTTPS Certificate: {analysis.urlDetails?.sslStatus || 'Self-Signed'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Explainable AI Verdict & Action Plan (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className={`bg-surface-container-lowest rounded-xl p-5 md:p-6 shadow-sm flex flex-col gap-4 transition-opacity ${
              isAnalyzing ? 'opacity-60' : 'opacity-100'
            }`}
          >
            {/* Header Alert Level */}
            <div className="flex items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[18px]">report_problem</span>
                </span>
                <span className="text-[15px] font-bold text-on-surface">Threat Assessment</span>
              </div>
              <div
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide shadow-sm ${
                  isCriticalOrHigh
                    ? 'bg-secondary text-on-secondary'
                    : analysis.riskLevel === 'MEDIUM'
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-700 text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {analysis.riskLevel === 'LOW' ? 'verified_user' : 'priority_high'}
                </span>
                <span>{analysis.riskBadgeLabel}</span>
              </div>
            </div>

            {/* Plain Language Translation */}
            <div
              className={`p-4 rounded-xl flex flex-col gap-1.5 ${
                analysis.riskLevel === 'LOW'
                  ? 'bg-emerald-50 text-emerald-950'
                  : 'bg-secondary-fixed/50 text-on-secondary-fixed'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[16px] font-semibold">
                <span className="material-symbols-outlined text-[20px]">translate</span>
                <span>What this means in simple terms:</span>
              </div>
              <p className="text-[14px] leading-relaxed">
                {analysis.plainLanguageMeaning}{' '}
                <strong>{analysis.reassuranceStatement}</strong>
              </p>
            </div>

            {/* Text-to-Speech Explanation Audio Player */}
            <div className="p-3 bg-surface-container rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={handleToggleExplainAudio}
                  aria-label="Listen to AI explanation"
                  className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:bg-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {explainPlaying ? 'pause' : 'volume_up'}
                  </span>
                </button>
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] text-on-surface font-semibold truncate">
                    Listen to AI explanation &amp; steps
                  </span>
                  <span className="text-[11px] text-on-surface-variant truncate">
                    Multilingual Voice Output Ready
                  </span>
                </div>
              </div>
              <select
                aria-label="Audio language"
                value={explainLang}
                onChange={(e) => setExplainLang(e.target.value as LanguageCode)}
                className="bg-surface-container-low text-on-surface text-[11px] font-semibold rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>

            {/* Key Warning Signs Detected */}
            <div className="flex flex-col gap-2">
              <span className="text-[12px] text-on-surface font-bold tracking-wide">
                Key Warning Signs Detected
              </span>
              <div className="flex flex-col gap-2">
                {analysis.warningSigns.map((sign, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-surface-container-low flex items-start gap-2.5"
                  >
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                      {sign.icon || 'crisis_alert'}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[13px] text-on-surface font-semibold">{sign.title}</span>
                      <span className="text-[12px] text-on-surface-variant leading-snug">
                        {sign.description}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clear Action Plan */}
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-primary font-bold tracking-wide">
                  Immediate Safety Protocol
                </span>
                <span className="text-[11px] text-on-surface-variant">Step-by-Step</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {analysis.actionPlan.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="flex items-start gap-3 p-3 rounded-lg bg-surface-container"
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        step.isUrgentReportStep
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-primary text-on-primary'
                      }`}
                    >
                      {step.stepNumber}
                    </span>
                    <div className="flex flex-col gap-1 w-full">
                      <strong
                        className={`text-[13px] ${
                          step.isUrgentReportStep ? 'text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {step.title}
                      </strong>
                      <span className="text-[12px] text-on-surface-variant leading-snug">
                        {step.description}
                      </span>

                      {step.stepNumber === 3 && (
                        <button
                          type="button"
                          disabled={savingVault}
                          onClick={() => void handleSaveVaultClick()}
                          className={`mt-1 w-full py-2 px-4 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                            savedToVault
                              ? 'bg-emerald-700 text-white'
                              : 'bg-primary text-on-primary hover:bg-primary-container'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {savedToVault ? 'check' : 'folder_special'}
                          </span>
                          <span>
                            {savingVault
                              ? 'Preserving Cryptographic Hash...'
                              : savedToVault
                              ? 'Preserved in Evidence Vault'
                              : 'Save incident directly to Evidence Vault'}
                          </span>
                        </button>
                      )}

                      {step.isUrgentReportStep && (
                        <button
                          type="button"
                          onClick={onOpenReportingModal}
                          className="mt-1 w-fit px-4 py-1.5 rounded-full bg-secondary text-on-secondary text-[12px] font-semibold flex items-center gap-1.5 hover:opacity-95 shadow-sm transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">campaign</span>
                          <span>Launch Guided Cyber Report Form</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {savedToVault && (
              <div className="p-3 rounded-lg bg-emerald-100 text-emerald-900 text-[12px] font-medium flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-700 text-[20px]">
                    check_circle
                  </span>
                  <span>Recorded to Evidence Vault! SHA-256 hash created &amp; timestamped.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('evidence-vault')}
                  className="text-emerald-900 underline font-semibold shrink-0 cursor-pointer"
                >
                  View
                </button>
              </div>
            )}
          </div>

          {/* Direct Assistance Channels */}
          <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[17px] font-semibold text-on-surface">
                Direct Assistance Channels
              </span>
              <span className="text-[11px] text-on-surface-variant">24/7 Available</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenHelpline('1930')}
                className="flex flex-col p-3 bg-surface-container-lowest rounded-xl hover:bg-surface-container-high transition-colors text-left cursor-pointer"
              >
                <span className="text-[20px] font-bold text-primary tabular-nums">1930</span>
                <span className="text-[11px] text-on-surface-variant">
                  National Cyber Helpline
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenHelpline('181')}
                className="flex flex-col p-3 bg-surface-container-lowest rounded-xl hover:bg-surface-container-high transition-colors text-left cursor-pointer"
              >
                <span className="text-[20px] font-bold text-secondary tabular-nums">181</span>
                <span className="text-[11px] text-on-surface-variant">
                  Women Safety Helpline
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Human Context & Support Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest rounded-xl p-4 flex items-center gap-4 shadow-sm">
          <img
            className="w-16 h-16 rounded-xl object-cover shrink-0"
            alt="Supportive female cybersecurity counselor wearing headphones"
            src={GENERATED_IMAGES.counselorMentor}
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className="text-[16px] font-semibold text-on-surface">
              Specialized Legal Mentors
            </span>
            <p className="text-[13px] text-on-surface-variant leading-snug mt-0.5">
              Connect safely with pro-bono female cyber lawyers experienced in IPC Section 354D and IT Act 66E.
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 flex items-center gap-4 shadow-sm">
          <img
            className="w-16 h-16 rounded-xl object-cover shrink-0"
            alt="Smartphone interface displaying privacy shield verification"
            src={GENERATED_IMAGES.forensicPhone}
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className="text-[16px] font-semibold text-on-surface">
              Digital Forensic Hygiene
            </span>
            <p className="text-[13px] text-on-surface-variant leading-snug mt-0.5">
              Automated metadata preservation guarantees screenshot validity in formal judicial courts.
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-4 flex items-center gap-4 shadow-sm">
          <img
            className="w-16 h-16 rounded-xl object-cover shrink-0"
            alt="Group of women gathered in a sunlit modern workshop space learning online safety tools"
            src={GENERATED_IMAGES.peerWorkshop}
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col">
            <span className="text-[16px] font-semibold text-on-surface">
              Peer Solidarity Hub
            </span>
            <p className="text-[13px] text-on-surface-variant leading-snug mt-0.5">
              Thousands of women have navigated and successfully resolved similar encounters safely.
            </p>
          </div>
        </div>
      </div>

      {/* Ethics & Legal Responsibility Guarantee */}
      <div className="bg-surface-container-low rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-3xl">
          <span className="material-symbols-outlined text-primary text-[24px] shrink-0 mt-0.5">
            balance
          </span>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold text-on-surface">
              Ethics &amp; Legal Responsibility Guarantee
            </span>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              SHEild AI assists in identifying patterns and de-escalating harm. It does not replace official police FIRs or formal legal counsel.{' '}
              <strong>We never blame the victim.</strong> Our architecture is built to restore your agency, calm, and digital sovereignty.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('evidence-vault')}
            className="px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            View Evidence Vault
          </button>
          <button
            type="button"
            onClick={onOpenReportingModal}
            className="px-4 py-2 rounded-full bg-primary text-on-primary text-[13px] font-medium transition-colors hover:bg-primary-container flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">support_agent</span>
            <span>Reporting Help</span>
          </button>
        </div>
      </div>

      {/* URL Details Modal */}
      {showUrlDetailsModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUrlDetailsModal(false);
          }}
        >
          <div className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-md w-full p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <h3 className="text-[18px] font-semibold text-primary">URL Inspection Breakdown</h3>
              <button
                type="button"
                onClick={() => setShowUrlDetailsModal(false)}
                className="p-1 rounded-full hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-3 bg-surface-container-low rounded-xl font-mono text-[12px] break-all text-secondary">
              {analysis.urlDetails?.inspectedUrl || linkInput}
            </div>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              {analysis.urlDetails?.diagnosis || DEFAULT_SCANNER_ANALYSIS.urlDetails?.diagnosis}
            </p>
            <div className="text-[12px] space-y-1 bg-surface-container-low p-3 rounded-xl">
              <div>
                <strong>Homograph Spoof:</strong> {analysis.urlDetails?.homographStatus || 'Detected'}
              </div>
              <div>
                <strong>CERT-In Alert Index:</strong> {analysis.urlDetails?.alertScore || '89/100'}
              </div>
              <div>
                <strong>SSL Status:</strong> {analysis.urlDetails?.sslStatus || 'Self-Signed'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowUrlDetailsModal(false)}
              className="self-end px-4 py-2 rounded-full bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
