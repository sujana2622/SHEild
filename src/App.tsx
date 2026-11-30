import { useEffect, useState } from 'react';
import {
  ActivityLogItem,
  AppRoute,
  LanguageCode,
  ReadinessCheckItem,
  ThreatAnalysisResult,
  VaultIncident,
} from './types/sheild';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_READINESS_CHECKS,
  INITIAL_VAULT_INCIDENTS,
} from './data/mockData';
import { formatIstTimestamp, sha256Hex } from './utils/crypto';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SafeExitCover } from './components/SafeExitCover';
import { VoiceCompanionModal } from './components/VoiceCompanionModal';
import { ReportingModal } from './components/ReportingModal';
import { HelplineModal } from './components/HelplineModal';
import { DashboardView } from './components/DashboardView';
import { ThreatScannerView } from './components/ThreatScannerView';
import { EvidenceVaultView } from './components/EvidenceVaultView';
import { IdentityProtectionView } from './components/IdentityProtectionView';
import { ReportingHelpView } from './components/ReportingHelpView';
import { SafetyAcademyView } from './components/SafetyAcademyView';

const STORAGE_KEYS = {
  vault: 'sheild_vault_incidents_v1',
  activity: 'sheild_activity_logs_v1',
  readiness: 'sheild_readiness_checks_v1',
  language: 'sheild_language_v1',
  academy: 'sheild_academy_completed_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [scannerTab, setScannerTab] = useState<'text' | 'image' | 'link' | 'voice'>('text');

  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadFromStorage<LanguageCode>(STORAGE_KEYS.language, 'en')
  );
  const [accessibilityMode, setAccessibilityMode] = useState(false);

  const [vaultIncidents, setVaultIncidents] = useState<VaultIncident[]>(() =>
    loadFromStorage<VaultIncident[]>(STORAGE_KEYS.vault, INITIAL_VAULT_INCIDENTS)
  );
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(() =>
    loadFromStorage<ActivityLogItem[]>(STORAGE_KEYS.activity, INITIAL_ACTIVITY_LOGS)
  );
  const [readinessChecks, setReadinessChecks] = useState<ReadinessCheckItem[]>(() =>
    loadFromStorage<ReadinessCheckItem[]>(STORAGE_KEYS.readiness, INITIAL_READINESS_CHECKS)
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.academy, [])
  );

  const [safeExitOpen, setSafeExitOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceInitialPrompt, setVoiceInitialPrompt] = useState<string | undefined>(undefined);
  const [reportingModalOpen, setReportingModalOpen] = useState(false);
  const [helplineTel, setHelplineTel] = useState<'1930' | '181' | '112' | null>(null);
  const [prefilledComplaintIncident, setPrefilledComplaintIncident] =
    useState<VaultIncident | null>(null);

  const [toast, setToast] = useState<{ msg: string; icon: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.vault, JSON.stringify(vaultIncidents));
    } catch {
      // ignore quota errors
    }
  }, [vaultIncidents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activityLogs));
    } catch {
      // ignore
    }
  }, [activityLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.readiness, JSON.stringify(readinessChecks));
    } catch {
      // ignore
    }
  }, [readinessChecks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.academy, JSON.stringify(completedLessons));
    } catch {
      // ignore
    }
  }, [completedLessons]);

  useEffect(() => {
    if (accessibilityMode) {
      document.documentElement.classList.add('a11y-high-contrast');
    } else {
      document.documentElement.classList.remove('a11y-high-contrast');
    }
  }, [accessibilityMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (voiceModalOpen) {
          setVoiceModalOpen(false);
        } else if (reportingModalOpen) {
          setReportingModalOpen(false);
        } else if (helplineTel) {
          setHelplineTel(null);
        } else {
          setSafeExitOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [voiceModalOpen, reportingModalOpen, helplineTel]);

  const showToast = (msg: string, icon: string = 'check_circle') => {
    setToast({ msg, icon });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 3200);
  };

  const handleNavigate = (
    route: AppRoute,
    requestedScannerTab?: 'text' | 'image' | 'link' | 'voice'
  ) => {
    if (requestedScannerTab) {
      setScannerTab(requestedScannerTab);
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleReadinessCheck = (id: string) => {
    setReadinessChecks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleCompleteSecurityAudit = () => {
    setActivityLogs((prev) => [
      {
        id: `act-${Date.now()}`,
        title: '60-Second Device Security Check',
        timeDisplay: 'Just now',
        description:
          'Verified SIM Swap lock, WhatsApp Two-Step status, and profile privacy visibility.',
        type: 'security_check',
      },
      ...prev,
    ]);
  };

  const handleSaveThreatToVault = async (
    analysis: ThreatAnalysisResult,
    sourceText: string,
    imageDataUrl?: string
  ) => {
    const timestamp = formatIstTimestamp();
    const digest = await sha256Hex(`${analysis.threatCategory}|${sourceText}|${timestamp}`);
    const caseId = `SH-2026-${Math.floor(100 + Math.random() * 899)}`;

    const newIncident: VaultIncident = {
      id: `inc-${Date.now()}`,
      caseId,
      title: analysis.threatCategory || 'AI Flagged Digital Threat',
      category:
        analysis.riskLevel === 'LOW' ? 'resolved' : 'active_threat',
      categoryBadge: analysis.riskBadgeLabel || 'Critical Threat',
      platform: imageDataUrl ? 'Screenshot Capture' : 'AI Threat Scanner',
      timestampDisplay: timestamp,
      targetHandleOrSender: 'Captured from Scanner',
      targetLabel: 'Source',
      sha256Hash: digest,
      statusType: analysis.riskLevel === 'LOW' ? 'reported' : 'critical',
      summaryText: `${analysis.plainLanguageMeaning} Input: "${sourceText.slice(0, 160)}"`,
      attachmentsSummary: imageDataUrl
        ? '1 Screenshot + AI Forensic Summary'
        : '1 Message Transcript + AI Forensic Summary',
      selectedForBundle: true,
      sizeKb: imageDataUrl ? 720 : 210,
      assets: imageDataUrl
        ? [
            {
              id: `asset-${Date.now()}`,
              fileName: 'Scanned_Screenshot.png',
              type: 'image',
              badgeLabel: 'OCR Extracted',
              ocrSnippet: analysis.extractedOcrText || sourceText.slice(0, 90),
              previewImageUrl: imageDataUrl,
            },
          ]
        : [],
    };

    setVaultIncidents((prev) => [newIncident, ...prev]);
    setActivityLogs((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `Saved ${caseId} to Private Vault`,
        timeDisplay: 'Just now',
        description: `${analysis.threatCategory} sealed with SHA-256 integrity timestamp.`,
        type: 'vault_saved',
      },
      ...prev,
    ]);
    showToast(`Case ${caseId} sealed in Evidence Vault!`, 'verified_user');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activeRoute={activeRoute}
        onNavigate={(r) => handleNavigate(r)}
        language={language}
        onLanguageChange={(l) => {
          setLanguage(l);
          showToast(`Language updated`, 'translate');
        }}
        accessibilityMode={accessibilityMode}
        onToggleAccessibility={() => {
          setAccessibilityMode((prev) => !prev);
          showToast(
            !accessibilityMode ? 'High-contrast accessibility enabled' : 'Standard contrast restored',
            'contrast'
          );
        }}
        onOpenVoiceModal={() => {
          setVoiceInitialPrompt(undefined);
          setVoiceModalOpen(true);
        }}
        onOpenHelpline={(tel) => setHelplineTel(tel)}
      />

      <main className="w-full pt-20 bg-surface flex-1">
        {activeRoute === 'dashboard' && (
          <DashboardView
            language={language}
            onLanguageChange={setLanguage}
            onNavigate={handleNavigate}
            onOpenVoiceModal={(prompt) => {
              setVoiceInitialPrompt(prompt);
              setVoiceModalOpen(true);
            }}
            onOpenHelpline={(tel) => setHelplineTel(tel)}
            onOpenReportingModal={() => setReportingModalOpen(true)}
            readinessChecks={readinessChecks}
            onToggleReadinessCheck={handleToggleReadinessCheck}
            activityLogs={activityLogs}
            onClearActivityLogs={() => setActivityLogs([])}
            onCompleteSecurityAudit={handleCompleteSecurityAudit}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'ai-threat-scanner' && (
          <ThreatScannerView
            initialTab={scannerTab}
            language={language}
            onNavigate={(r) => handleNavigate(r)}
            onSaveThreatToVault={handleSaveThreatToVault}
            onOpenReportingModal={() => setReportingModalOpen(true)}
            onOpenVoiceModal={() => {
              setVoiceInitialPrompt(undefined);
              setVoiceModalOpen(true);
            }}
            onOpenHelpline={(tel) => setHelplineTel(tel)}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'evidence-vault' && (
          <EvidenceVaultView
            incidents={vaultIncidents}
            onAddIncident={(inc) => setVaultIncidents((prev) => [inc, ...prev])}
            onDeleteIncident={(id) =>
              setVaultIncidents((prev) => prev.filter((item) => item.id !== id))
            }
            onArchiveIncident={(id) =>
              setVaultIncidents((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        category: 'resolved',
                        statusType: 'reported',
                        statusTitle: 'Archived / Resolved',
                        statusSubtitle: 'Preserved locally',
                      }
                    : item
                )
              )
            }
            onToggleBundleSelect={(id) =>
              setVaultIncidents((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? { ...item, selectedForBundle: !item.selectedForBundle }
                    : item
                )
              )
            }
            onAttachToComplaint={(inc) => {
              setPrefilledComplaintIncident(inc);
              handleNavigate('reporting-and-help');
            }}
            onNavigate={(r) => handleNavigate(r)}
            onSafeExit={() => setSafeExitOpen(true)}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'identity-protection' && (
          <IdentityProtectionView
            language={language}
            readinessChecks={readinessChecks}
            onToggleReadinessCheck={handleToggleReadinessCheck}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'reporting-and-help' && (
          <ReportingHelpView
            language={language}
            prefilledIncident={prefilledComplaintIncident}
            onOpenHelpline={(tel) => setHelplineTel(tel)}
            onShowToast={showToast}
          />
        )}

        {activeRoute === 'safety-academy' && (
          <SafetyAcademyView
            language={language}
            completedLessons={completedLessons}
            onCompleteLesson={(id) =>
              setCompletedLessons((prev) => (prev.includes(id) ? prev : [...prev, id]))
            }
            onShowToast={showToast}
          />
        )}
      </main>

      <Footer onSafeExit={() => setSafeExitOpen(true)} />

      <SafeExitCover isOpen={safeExitOpen} onReturn={() => setSafeExitOpen(false)} />

      <VoiceCompanionModal
        isOpen={voiceModalOpen}
        initialPrompt={voiceInitialPrompt}
        language={language}
        onLanguageChange={setLanguage}
        onClose={() => setVoiceModalOpen(false)}
        onNavigate={(r) => handleNavigate(r)}
      />

      <ReportingModal
        isOpen={reportingModalOpen}
        onClose={() => setReportingModalOpen(false)}
        onOpenFullReporting={() => handleNavigate('reporting-and-help')}
      />

      <HelplineModal tel={helplineTel} onClose={() => setHelplineTel(null)} />

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 border border-surface-container-highest/20">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">
            {toast.icon}
          </span>
          <span className="text-[13px] font-medium">{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
