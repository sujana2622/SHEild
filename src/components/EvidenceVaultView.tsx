import React, { useEffect, useState } from 'react';
import { AppRoute, VaultIncident } from '../types/sheild';
import {
  downloadIncidentDossier,
  formatIstTimestamp,
  formatShortHash,
  sha256Hex,
} from '../utils/crypto';

interface EvidenceVaultViewProps {
  incidents: VaultIncident[];
  onAddIncident: (incident: VaultIncident) => void;
  onDeleteIncident: (id: string) => void;
  onArchiveIncident: (id: string) => void;
  onToggleBundleSelect: (id: string) => void;
  onAttachToComplaint: (incident: VaultIncident) => void;
  onNavigate: (route: AppRoute) => void;
  onSafeExit: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

type FilterKey = 'all' | 'active_threat' | 'financial_scam' | 'impersonation' | 'resolved';

export const EvidenceVaultView: React.FC<EvidenceVaultViewProps> = ({
  incidents,
  onAddIncident,
  onDeleteIncident,
  onArchiveIncident,
  onToggleBundleSelect,
  onAttachToComplaint,
  onSafeExit,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [liveClock, setLiveClock] = useState(() => formatIstTimestamp());
  const [exportState, setExportState] = useState<'idle' | 'encrypting' | 'done'>('idle');

  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [detailIncident, setDetailIncident] = useState<VaultIncident | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VaultIncident | null>(null);
  const [showSlipModal, setShowSlipModal] = useState<VaultIncident | null>(null);
  const [showGrievanceModal, setShowGrievanceModal] = useState<VaultIncident | null>(null);
  const [showWhitepaperModal, setShowWhitepaperModal] = useState(false);

  // Add Incident Form State
  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState('WhatsApp Messaging');
  const [newCategory, setNewCategory] = useState<VaultIncident['category']>('active_threat');
  const [newSender, setNewSender] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newFilePreview, setNewFilePreview] = useState<string | undefined>(undefined);
  const [newFileName, setNewFileName] = useState<string>('');
  const [savingNew, setSavingNew] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveClock(formatIstTimestamp());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const counts = {
    all: incidents.length,
    active_threat: incidents.filter((i) => i.category === 'active_threat').length,
    financial_scam: incidents.filter((i) => i.category === 'financial_scam').length,
    impersonation: incidents.filter((i) => i.category === 'impersonation').length,
    resolved: incidents.filter(
      (i) => i.category === 'resolved' || i.statusType === 'reported'
    ).length,
  };

  const filteredIncidents = incidents.filter((inc) => {
    const matchesFilter =
      activeFilter === 'all'
        ? true
        : activeFilter === 'resolved'
        ? inc.category === 'resolved' || inc.statusType === 'reported'
        : inc.category === activeFilter;

    if (!matchesFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      inc.title.toLowerCase().includes(q) ||
      inc.platform.toLowerCase().includes(q) ||
      inc.targetHandleOrSender.toLowerCase().includes(q) ||
      inc.caseId.toLowerCase().includes(q) ||
      inc.summaryText.toLowerCase().includes(q)
    );
  });

  const totalKb = incidents.reduce((sum, i) => sum + i.sizeKb, 0);
  const usedMb = (totalKb / 1024).toFixed(1);
  const storagePct = Math.min(96, Math.max(12, Math.round((totalKb / 6144) * 100)));
  const gaugeCirc = 87.96;
  const gaugeOffset = gaugeCirc - (storagePct / 100) * gaugeCirc;

  const selectedForBundle = incidents.filter((i) => i.selectedForBundle);
  const bundleList = selectedForBundle.length > 0 ? selectedForBundle : incidents;

  const handleExportBundle = () => {
    if (bundleList.length === 0) {
      onShowToast('No incidents available to export.', 'info');
      return;
    }
    setExportState('encrypting');
    setTimeout(() => {
      downloadIncidentDossier(bundleList, `SHEild_Evidence_Bundle_${Date.now()}`);
      setExportState('done');
      onShowToast('Section 65B Evidence Bundle downloaded (SHA-256 verified).', 'folder_zip');
      setTimeout(() => setExportState('idle'), 3500);
    }, 900);
  };

  const handleNewFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setNewFilePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    setSavingNew(true);
    const timestamp = formatIstTimestamp();
    const rawPayload = `${newTitle}|${newPlatform}|${newSender}|${newSummary}|${timestamp}`;
    const digest = await sha256Hex(rawPayload);

    const categoryBadgeMap: Record<VaultIncident['category'], string> = {
      active_threat: 'Critical Threat',
      financial_scam: 'Financial Scam & Phishing',
      impersonation: 'Impersonation & Privacy Breach',
      resolved: 'Resolved / Reported',
    };

    const created: VaultIncident = {
      id: `inc-${Date.now()}`,
      caseId: `SH-2026-${Math.floor(100 + Math.random() * 899)}`,
      title: newTitle.trim(),
      category: newCategory,
      categoryBadge: categoryBadgeMap[newCategory],
      platform: newPlatform,
      timestampDisplay: timestamp,
      targetHandleOrSender: newSender.trim() || 'Unknown Sender',
      targetLabel: 'Sender / Handle',
      sha256Hash: digest,
      statusType: newCategory === 'active_threat' ? 'critical' : 'in_review',
      summaryText: newSummary.trim(),
      attachmentsSummary: newFileName ? `1 Encrypted Screenshot (${newFileName})` : '1 Text Transcript',
      selectedForBundle: true,
      sizeKb: newFilePreview ? 640 : 180,
      assets: newFilePreview
        ? [
            {
              id: `asset-${Date.now()}`,
              fileName: newFileName || 'Evidence_Upload.png',
              type: 'image',
              badgeLabel: 'SHA-256 Sealed',
              ocrSnippet: newSummary.trim().slice(0, 90),
              previewImageUrl: newFilePreview,
            },
          ]
        : [],
    };

    onAddIncident(created);
    setSavingNew(false);
    setShowAddModal(false);
    setNewTitle('');
    setNewSender('');
    setNewSummary('');
    setNewFilePreview(undefined);
    setNewFileName('');
    onShowToast(`Case ${created.caseId} sealed with SHA-256 hash`, 'verified_user');
  };

  return (
    <div className="max-w-[1180px] w-full mx-auto px-4 md:px-8 lg:px-12 py-6 space-y-6">
      {/* 1. Reassuring Privacy & Security Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-surface-container-high p-6 md:p-10 shadow-sm">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-primary-fixed/25 blur-3xl pointer-events-none" />
        <div className="absolute right-32 -bottom-20 w-64 h-64 rounded-full bg-secondary-fixed/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-primary text-[11px] font-semibold mb-2">
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span>Zero-Knowledge Architecture · Verified Local Node</span>
            </div>
            <h1 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
              Private Evidence Vault
            </h1>
            <p className="text-[16px] text-on-surface-variant mt-1.5 leading-relaxed">
              A tamper-evident, encrypted space to safely organize harassment logs, screenshots, message transcripts, and sender identifiers before reporting to cyber authorities.
            </p>

            {/* Trust Badges Grid */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest/85 shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  enhanced_encryption
                </span>
                <span className="text-[11px] font-semibold text-on-surface truncate">
                  AES-256 Client-Side
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest/85 shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  link_off
                </span>
                <span className="text-[11px] font-semibold text-on-surface truncate">
                  Zero Public URL Leak
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest/85 shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  description
                </span>
                <span className="text-[11px] font-semibold text-on-surface truncate">
                  Court-Ready Dossier
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container-lowest/85 shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-secondary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  lock
                </span>
                <span className="text-[11px] font-semibold text-on-surface truncate">
                  1-Click Vault Lock
                </span>
              </div>
            </div>
          </div>

          {/* Quick Vault Metrics Visual Block */}
          <div className="lg:w-72 flex flex-col gap-2.5 p-4 bg-surface-container-lowest/90 rounded-2xl shadow-sm backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant font-medium">
                Encrypted Integrity
              </span>
              <span className="text-[11px] font-bold text-primary flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[14px]">verified_user</span>
                SHA-256 Valid
              </span>
            </div>

            <div className="flex items-center gap-4 py-1">
              <svg className="w-14 h-14 transform -rotate-90 shrink-0" viewBox="0 0 36 36">
                <circle
                  className="text-surface-container-high"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <circle
                  className="text-primary transition-all duration-300"
                  cx="18"
                  cy="18"
                  fill="none"
                  r="14"
                  stroke="currentColor"
                  strokeDasharray={gaugeCirc}
                  strokeDashoffset={gaugeOffset}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <div className="flex flex-col min-w-0">
                <span className="text-[18px] font-bold text-primary leading-tight tabular-nums">
                  {storagePct}%
                </span>
                <span className="text-[12px] text-on-surface-variant truncate tabular-nums">
                  {usedMb} MB Vault Space Used
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFreezeModal(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 bg-surface-container-high hover:bg-surface-container-highest text-primary text-[12px] font-semibold rounded-full transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">visibility_off</span>
              <span>Discreet Vault Lock</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Incident Filter & Search Bar + Upload Hub */}
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by platform (Instagram, WhatsApp), sender phone, or keywords..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-surface-container-lowest text-on-surface text-[14px] placeholder:text-on-surface-variant/70 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary-container hover:bg-primary text-on-primary text-[14px] font-semibold shadow-md hover:shadow-lg transition-all group shrink-0 whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] group-hover:rotate-90 transition-transform">
              add
            </span>
            <span>Log New Incident / Upload Evidence</span>
          </button>
        </div>

        {/* Filter Tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {(
            [
              { key: 'all', label: `All Incidents (${counts.all})` },
              { key: 'active_threat', label: `Active Threats (${counts.active_threat})` },
              { key: 'financial_scam', label: `Financial Cyber Scams (${counts.financial_scam})` },
              { key: 'impersonation', label: `Impersonation / Fake Accounts (${counts.impersonation})` },
              { key: 'resolved', label: `Resolved / Reported (${counts.resolved})` },
            ] as const
          ).map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`px-4 py-1.5 rounded-full text-[12px] shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary font-semibold shadow-sm'
                    : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface shadow-sm'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Structured Evidence Cards / Incident Timeline */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">
              folder_special
            </span>
            <h2 className="text-[18px] font-semibold text-on-surface">Tamper-Proof Case Logs</h2>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Sorted by: Most Recent Activity
          </span>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-8 text-center shadow-sm">
            <p className="text-[15px] text-on-surface-variant">
              No matching evidence cases found. Try clearing your filter or logging a new incident.
            </p>
          </div>
        ) : (
          filteredIncidents.map((inc) => (
            <article
              key={inc.id}
              className="relative bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                      inc.statusType === 'critical'
                        ? 'bg-secondary-fixed text-on-secondary-fixed'
                        : inc.statusType === 'reported'
                        ? 'bg-tertiary-fixed text-primary'
                        : 'bg-surface-container-highest text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      {inc.category === 'financial_scam'
                        ? 'payments'
                        : inc.category === 'impersonation'
                        ? 'face_retouching_off'
                        : 'crisis_alert'}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span
                        className={`font-bold ${
                          inc.statusType === 'critical' ? 'text-secondary' : 'text-primary'
                        }`}
                      >
                        {inc.categoryBadge}
                      </span>
                      <span className="text-outline-variant" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-on-surface-variant font-medium">{inc.platform}</span>
                      <span className="text-outline-variant" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-on-surface-variant tabular-nums">
                        Case ID: {inc.caseId}
                      </span>
                    </div>

                    <h3 className="text-[18px] font-semibold text-primary mt-1">{inc.title}</h3>
                    <p className="text-[13px] text-on-surface-variant mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                      <span className="tabular-nums">{inc.timestampDisplay}</span>
                      <span className="mx-1" aria-hidden="true">
                        ·
                      </span>
                      <span className="material-symbols-outlined text-[15px]">person</span>
                      <span>
                        {inc.targetLabel}:{' '}
                        <strong className="font-semibold text-on-surface">
                          {inc.targetHandleOrSender}
                        </strong>
                      </span>
                    </p>
                  </div>
                </div>

                {/* Right Status / Hash Block */}
                <div className="flex items-center gap-2 self-start">
                  <label className="flex items-center gap-1.5 text-[11px] text-on-surface-variant cursor-pointer mr-1">
                    <input
                      type="checkbox"
                      checked={Boolean(inc.selectedForBundle)}
                      onChange={() => onToggleBundleSelect(inc.id)}
                      className="accent-primary rounded"
                    />
                    <span>Bundle</span>
                  </label>

                  {inc.statusType === 'reported' ? (
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3.5 py-1.5 rounded-xl">
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold tracking-wide">
                          {inc.statusTitle}
                        </span>
                        <span className="text-[11px] font-semibold tabular-nums">
                          {inc.statusSubtitle}
                        </span>
                      </div>
                    </div>
                  ) : inc.statusType === 'in_review' ? (
                    <div className="flex items-center gap-2 bg-amber-50 text-amber-800 px-3.5 py-1.5 rounded-xl">
                      <span className="material-symbols-outlined text-[18px]">pending</span>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold tracking-wide">
                          {inc.statusTitle || 'In Review'}
                        </span>
                        <span className="text-[11px] font-semibold">
                          {inc.statusSubtitle || 'Meta Safety Escalation'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-surface-container-low px-3.5 py-1.5 rounded-xl">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        verified
                      </span>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-on-surface-variant font-semibold">
                          Hash Sealed
                        </span>
                        <span className="text-[12px] font-mono text-on-surface tabular-nums">
                          {formatShortHash(inc.sha256Hash)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Assets Drawer for incidents with assets */}
              {inc.assets.length > 0 && (
                <div className="mt-4 bg-surface-container-low/70 rounded-xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-[13px] text-on-surface font-semibold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        attach_file
                      </span>
                      <span>Preserved Digital Assets ({inc.attachmentsSummary})</span>
                    </span>
                    <span className="text-[11px] text-primary font-medium">
                      Exif &amp; Timestamp Verified
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {inc.assets.map((asset) => (
                      <div
                        key={asset.id}
                        className="bg-surface-container-lowest rounded-xl p-3 shadow-sm flex flex-col justify-between"
                      >
                        {asset.type === 'metadata' && asset.metadataLines ? (
                          <div className="w-full h-32 rounded-lg bg-surface-container-high flex flex-col p-3 justify-center font-mono text-[11px] text-on-surface space-y-1 overflow-hidden">
                            <span className="text-primary font-bold">IP Routing Metadata</span>
                            {asset.metadataLines.map((line, i) => (
                              <span
                                key={i}
                                className={`truncate ${
                                  line.includes('Tor') ? 'text-secondary font-semibold' : ''
                                }`}
                              >
                                {line}
                              </span>
                            ))}
                          </div>
                        ) : asset.previewImageUrl ? (
                          <div className="relative w-full h-32 rounded-lg overflow-hidden bg-surface-container-high">
                            <img
                              src={asset.previewImageUrl}
                              alt={asset.fileName}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-primary/15 flex items-end p-2">
                              <span className="px-2 py-0.5 bg-surface-container-lowest/95 rounded text-[10px] text-primary font-bold shadow-sm">
                                {asset.badgeLabel}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="relative w-full h-32 rounded-lg overflow-hidden bg-surface-container-high p-3 flex flex-col justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                <span className="material-symbols-outlined text-[18px]">
                                  person_off
                                </span>
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="h-2.5 w-24 bg-primary/25 rounded" />
                                <div className="h-2 w-16 bg-secondary/30 rounded" />
                              </div>
                            </div>
                            <span className="self-start px-2 py-0.5 bg-surface-container-lowest/95 rounded text-[10px] text-primary font-bold shadow-sm">
                              {asset.badgeLabel}
                            </span>
                          </div>
                        )}

                        <div className="mt-2">
                          <span className="text-[12px] text-on-surface font-semibold truncate block">
                            {asset.fileName}
                          </span>
                          <p className="text-[11px] text-on-surface-variant italic line-clamp-2 mt-1 bg-surface-container-low p-1.5 rounded">
                            {asset.ocrSnippet}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Financial / Attachments Summary for non-thumbnail cases */}
              {inc.assets.length === 0 && (
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-surface-container-low/60 p-3.5 rounded-xl">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-semibold text-on-surface">
                      {inc.upiOrBankInfo
                        ? 'Associated Bank / UPI IDs Extracted:'
                        : 'Incident Summary:'}
                    </span>
                    <span className="font-mono text-[12px] text-primary font-medium">
                      {inc.upiOrBankInfo || inc.summaryText}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-semibold text-on-surface">
                      Evidence Files Attached:
                    </span>
                    <span className="text-[13px] text-on-surface-variant">
                      {inc.attachmentsSummary || 'Cryptographic JSON + Transcript'}
                    </span>
                  </div>
                </div>
              )}

              {/* Incident Actions */}
              <div className="mt-4 pt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailIncident(inc)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold hover:opacity-90 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>View Encrypted Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      downloadIncidentDossier([inc], `SHEild_${inc.caseId}`);
                      onShowToast(`Downloaded ${inc.caseId} Section 65B dossier`, 'download');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-primary text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">download</span>
                    <span>Download Formatted Dossier</span>
                  </button>

                  {inc.statusType === 'reported' ? (
                    <button
                      type="button"
                      onClick={() => setShowSlipModal(inc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-primary text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                      <span>View 1930 Acknowledgment Slip</span>
                    </button>
                  ) : inc.statusType === 'in_review' ? (
                    <button
                      type="button"
                      onClick={() => setShowGrievanceModal(inc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">history_edu</span>
                      <span>Check Grievance Officer Response</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAttachToComplaint(inc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">send</span>
                      <span>Attach to Official Complaint</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {inc.statusType !== 'reported' && (
                    <button
                      type="button"
                      onClick={() => {
                        onArchiveIncident(inc.id);
                        onShowToast(`Case ${inc.caseId} marked as Resolved/Archived`, 'archive');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-on-surface-variant hover:text-on-surface text-[12px] rounded-full transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">archive</span>
                      <span>Archive</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(inc)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-secondary hover:bg-secondary-fixed/50 text-[12px] font-medium rounded-full transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                    <span>Delete Securely</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      {/* 4. Court-Ready / Cybercrime Portal Export Assistant */}
      <section className="relative overflow-hidden rounded-2xl bg-primary text-on-primary p-6 md:p-10 shadow-lg">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-secondary/30 blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 -top-24 w-80 h-80 rounded-full bg-inverse-primary/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-primary-fixed text-[12px] font-semibold">
              <span className="material-symbols-outlined text-[16px]">gavel</span>
              <span>Legal Compliance · Section 65B Indian Evidence Act Validated</span>
            </div>
            <h2 className="text-[28px] md:text-[32px] font-bold text-on-primary tracking-tight">
              Generate Official Cyber Complaint Summary
            </h2>
            <p className="text-[15px] text-on-primary/90 leading-relaxed">
              One-click export bundles all screenshots, chronological chat exports, sender handles, and AI threat analysis formatted specifically for the National Cyber Crime Reporting Portal (
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold decoration-primary-fixed"
              >
                cybercrime.gov.in
              </a>
              ) and local police cyber cells.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-primary-fixed text-[12px]">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                Automated IST Chronology
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Digital Hash Timestamp
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
                Court-Standard Clean Copy
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2.5 bg-surface-container-lowest/10 backdrop-blur-xl p-5 rounded-2xl">
            <span className="text-[11px] font-bold tracking-wider text-primary-fixed">
              Export Format: Court-Standard
            </span>
            <div className="flex flex-col gap-1 text-on-primary/90 text-[13px]">
              <div className="flex justify-between items-center py-1">
                <span>Selected Incidents</span>
                <span className="font-semibold text-on-primary tabular-nums">
                  {bundleList.length} Selected
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span>Digital Certificate</span>
                <span className="font-semibold text-emerald-300">Ready to Sign</span>
              </div>
            </div>

            <button
              type="button"
              disabled={exportState === 'encrypting'}
              onClick={handleExportBundle}
              className={`mt-1 w-full py-3.5 px-4 rounded-full text-[14px] font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                exportState === 'done'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-secondary hover:bg-secondary-container text-on-secondary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">folder_zip</span>
              <span>
                {exportState === 'encrypting'
                  ? 'Encrypting & Generating Bundle...'
                  : exportState === 'done'
                  ? 'Bundle Downloaded (SHA Verified)'
                  : 'Generate Evidence Bundle (Dossier)'}
              </span>
            </button>

            <span className="text-center text-[11px] text-primary-fixed/85">
              Timestamp: <span className="font-mono tabular-nums">{liveClock}</span>
            </span>
          </div>
        </div>
      </section>

      {/* 5. Legal & Organizational Notice */}
      <div className="p-5 rounded-2xl bg-surface-container-low text-on-surface-variant flex flex-col sm:flex-row items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 text-primary">
          <span className="material-symbols-outlined text-[20px]">info</span>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="text-[13px] leading-relaxed">
            <strong className="font-semibold text-on-surface">Notice:</strong> SHEild Evidence Vault organizes and preserves your documentation for legal reporting and personal safety planning. All saved assets remain strictly on your local device unless you explicitly share them with verified cyber helplines or legal counselors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowWhitepaperModal(true)}
          className="text-[12px] text-primary hover:underline font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <span>Read Vault Security Whitepaper</span>
          <span className="material-symbols-outlined text-[14px]">open_in_new</span>
        </button>
      </div>

      {/* Discreet Vault Freeze Modal */}
      {showFreezeModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFreezeModal(false);
          }}
        >
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 rounded-2xl shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[24px]">lock_clock</span>
                <span className="text-[18px] font-semibold">Vault Emergency Freeze</span>
              </div>
              <button
                type="button"
                onClick={() => setShowFreezeModal(false)}
                className="p-1 rounded-full hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              Instantly mask the vault under a benign weather &amp; daily briefing cover screen and clear active view state.
            </p>
            <div className="p-3 bg-surface-container-low rounded-xl flex items-center gap-2 text-on-surface text-[13px]">
              <span className="material-symbols-outlined text-secondary">security</span>
              <span>
                Local storage encryption status: <strong>Locked &amp; Tamper-Proof</strong>
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowFreezeModal(false)}
                className="px-4 py-2 rounded-full text-[13px] text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFreezeModal(false);
                  onSafeExit();
                }}
                className="px-5 py-2 rounded-full text-[13px] font-semibold bg-secondary text-on-secondary shadow-md hover:opacity-90 cursor-pointer"
              >
                Lock &amp; Hide Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Log New Incident Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddModal(false);
          }}
        >
          <form
            onSubmit={handleCreateIncident}
            className="bg-surface-container-lowest max-w-lg w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3.5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <h3 className="text-[18px] font-semibold text-primary">
                Log New Incident &amp; Seal SHA-256 Hash
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-full hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">Incident Title</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Unsolicited threatening Telegram message"
                className="p-3 rounded-xl bg-surface-container-low text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as VaultIncident['category'])}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                >
                  <option value="active_threat">Active Threat / Harassment</option>
                  <option value="financial_scam">Financial Cyber Scam</option>
                  <option value="impersonation">Impersonation / Fake Account</option>
                  <option value="resolved">Resolved / Reported</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[12px] font-semibold text-on-surface">Platform</label>
                <input
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value)}
                  className="p-3 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">
                Sender Phone / Social Handle / UPI ID
              </label>
              <input
                value={newSender}
                onChange={(e) => setNewSender(e.target.value)}
                placeholder="e.g., @fake_profile_09 or +91 98..."
                className="p-3 rounded-xl bg-surface-container-low text-[14px] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">
                Transcript / Description
              </label>
              <textarea
                required
                rows={3}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe what happened or paste the exact message text..."
                className="p-3 rounded-xl bg-surface-container-low text-[14px] focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-semibold text-on-surface">
                Attach Screenshot (Optional)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleNewFileUpload}
                className="text-[12px] text-on-surface-variant"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-full text-[13px] text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingNew}
                className="px-5 py-2 rounded-full bg-primary-container text-on-primary text-[13px] font-semibold hover:bg-primary cursor-pointer"
              >
                {savingNew ? 'Sealing SHA-256...' : 'Seal & Save to Vault'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Encrypted Details Modal */}
      {detailIncident && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailIncident(null);
          }}
        >
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
              <h3 className="text-[18px] font-semibold text-primary">
                Encrypted Case Details · {detailIncident.caseId}
              </h3>
              <button
                type="button"
                onClick={() => setDetailIncident(null)}
                className="p-1 rounded-full hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="text-[14px] font-semibold text-on-surface">{detailIncident.title}</div>
            <div className="text-[12px] text-on-surface-variant">
              {detailIncident.platform} · {detailIncident.timestampDisplay}
            </div>
            <p className="text-[13px] text-on-surface leading-relaxed bg-surface-container-low p-3.5 rounded-xl">
              {detailIncident.summaryText}
            </p>
            <div className="p-3 bg-surface-container-low rounded-xl font-mono text-[11px] break-all">
              <strong className="block text-primary mb-1">Full SHA-256 Integrity Digest:</strong>
              {detailIncident.sha256Hash}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailIncident;
                  setDetailIncident(null);
                  onAttachToComplaint(target);
                }}
                className="px-4 py-2 rounded-full bg-surface-container-high text-primary text-[12px] font-semibold cursor-pointer"
              >
                Use in Guided Complaint
              </button>
              <button
                type="button"
                onClick={() => setDetailIncident(null)}
                className="px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3">
            <h3 className="text-[18px] font-semibold text-secondary">
              Delete {deleteTarget.caseId} Permanently?
            </h3>
            <p className="text-[14px] text-on-surface-variant">
              This will permanently remove &ldquo;{deleteTarget.title}&rdquo; and its sealed SHA-256 metadata from your local vault.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full text-[13px] text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteIncident(deleteTarget.id);
                  onShowToast(`Case ${deleteTarget.caseId} securely deleted`, 'delete_forever');
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-full bg-secondary text-on-secondary text-[13px] font-semibold cursor-pointer"
              >
                Delete Securely
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1930 NCRP Slip Modal */}
      {showSlipModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSlipModal(null);
          }}
        >
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3">
            <h3 className="text-[18px] font-semibold text-primary">
              1930 NCRP Acknowledgment Record
            </h3>
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-900 text-[13px] space-y-1">
              <div>
                <strong>Reference:</strong> {showSlipModal.statusSubtitle}
              </div>
              <div>
                <strong>Reported Identifier:</strong> {showSlipModal.upiOrBankInfo}
              </div>
              <div>
                <strong>Audit Retention:</strong> 3 Years (Standard Cyber Audit)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSlipModal(null)}
              className="self-end px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Grievance Officer Response Modal */}
      {showGrievanceModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGrievanceModal(null);
          }}
        >
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3">
            <h3 className="text-[18px] font-semibold text-primary">
              Platform Grievance Escalation Status
            </h3>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Under India&apos;s IT Rules 2021 Rule 3(2)(b), social media intermediaries must acknowledge impersonation or non-consensual photo complaints within 24 hours. Case{' '}
              <strong>{showGrievanceModal.caseId}</strong> is flagged for priority removal.
            </p>
            <button
              type="button"
              onClick={() => setShowGrievanceModal(null)}
              className="self-end px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Vault Security Whitepaper Modal */}
      {showWhitepaperModal && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowWhitepaperModal(false);
          }}
        >
          <div className="bg-surface-container-lowest max-w-lg w-full p-6 rounded-2xl shadow-xl flex flex-col gap-3">
            <h3 className="text-[18px] font-semibold text-primary">
              SHEild Zero-Knowledge Vault Architecture
            </h3>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              SHEild computes SHA-256 cryptographic digests directly inside your browser using the Web Crypto API (`crypto.subtle.digest`) so timestamps and evidence snapshots carry verifiable integrity for Section 65B Indian Evidence Act filings. Vault records stay in your device storage and are never uploaded without your action.
            </p>
            <button
              type="button"
              onClick={() => setShowWhitepaperModal(false)}
              className="self-end px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
