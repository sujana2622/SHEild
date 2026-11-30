export type AppRoute =
  | 'dashboard'
  | 'ai-threat-scanner'
  | 'evidence-vault'
  | 'identity-protection'
  | 'reporting-and-help'
  | 'safety-academy';

export type LanguageCode = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'bn' | 'mr' | 'ur';

export interface ThreatWarningSign {
  title: string;
  description: string;
  icon: string;
}

export interface ThreatActionStep {
  stepNumber: number;
  title: string;
  description: string;
  isUrgentReportStep?: boolean;
}

export interface ThreatUrlDetails {
  isUrlEvaluated?: boolean;
  inspectedUrl?: string;
  diagnosis?: string;
  homographStatus?: string;
  alertScore?: string;
  sslStatus?: string;
}

export interface ThreatAnalysisResult {
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  riskBadgeLabel: string;
  threatCategory: string;
  plainLanguageMeaning: string;
  reassuranceStatement: string;
  extractedOcrText: string;
  warningSigns: ThreatWarningSign[];
  actionPlan: ThreatActionStep[];
  urlDetails?: ThreatUrlDetails;
  recommendedHelpline: string;
}

export interface VaultAsset {
  id: string;
  fileName: string;
  type: 'image' | 'metadata' | 'audio' | 'text';
  badgeLabel: string;
  ocrSnippet: string;
  previewImageUrl?: string;
  metadataLines?: string[];
}

export interface VaultIncident {
  id: string;
  caseId: string;
  title: string;
  category: 'active_threat' | 'financial_scam' | 'impersonation' | 'resolved';
  categoryBadge: string;
  platform: string;
  timestampDisplay: string;
  targetHandleOrSender: string;
  targetLabel: string;
  sha256Hash: string;
  statusType: 'critical' | 'reported' | 'in_review' | 'archived';
  statusTitle?: string;
  statusSubtitle?: string;
  summaryText: string;
  upiOrBankInfo?: string;
  attachmentsSummary?: string;
  assets: VaultAsset[];
  selectedForBundle?: boolean;
  sizeKb: number;
}

export interface ActivityLogItem {
  id: string;
  title: string;
  timeDisplay: string;
  description: string;
  type: 'scan_safe' | 'scan_alert' | 'vault_saved' | 'security_check';
}

export interface ReadinessCheckItem {
  id: string;
  title: string;
  subtitle: string;
  completed: boolean;
  points: number;
}

export interface AcademyLesson {
  id: string;
  title: string;
  duration: string;
  languagesSummary: string;
  summary: string;
  audioScript: string;
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
  explanation: string;
}
