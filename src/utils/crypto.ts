import { VaultIncident } from '../types/sheild';

export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function formatShortHash(hash: string): string {
  if (!hash || hash.length < 12) return `#${hash || 'e9a4f...3c82'}`;
  return `#${hash.slice(0, 5)}...${hash.slice(-4)}`;
}

export function formatIstTimestamp(date: Date = new Date()): string {
  const datePart = date.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
  return `${datePart} • ${timePart} IST`;
}

export function downloadIncidentDossier(incidents: VaultIncident[], bundleName: string): void {
  const generatedAt = formatIstTimestamp();
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SHEild Section 65B Evidence Dossier - ${bundleName}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #181445; background: #fcf8ff; margin: 40px; line-height: 1.55; }
    .header { border-bottom: 2px solid #340075; padding-bottom: 16px; margin-bottom: 24px; }
    .badge { display: inline-block; background: #ebdcff; color: #340075; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; }
    .case { background: #ffffff; border: 1px solid #ccc3d4; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
    .hash { font-family: monospace; font-size: 12px; background: #f6f2ff; padding: 8px 12px; border-radius: 6px; word-break: break-all; }
    h1 { color: #340075; margin: 8px 0 4px; }
    h2 { color: #340075; margin: 0 0 8px; font-size: 18px; }
    .meta { color: #4a4452; font-size: 13px; margin-bottom: 10px; }
    .footer { margin-top: 32px; font-size: 12px; color: #4a4452; border-top: 1px solid #ccc3d4; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <span class="badge">SECTION 65B INDIAN EVIDENCE ACT • CLIENT-SEALED MANIFEST</span>
    <h1>SHEild Forensic Evidence Summary</h1>
    <div class="meta">Generated: ${generatedAt} | Helplines: 1930 (Cyber Fraud) • 181 (Women) • 112 (Emergency) | Portal: cybercrime.gov.in</div>
  </div>
  ${incidents
    .map(
      (inc) => `
  <div class="case">
    <div class="meta"><strong>Case ID:</strong> ${inc.caseId} | <strong>Category:</strong> ${inc.categoryBadge} | <strong>Platform:</strong> ${inc.platform}</div>
    <h2>${inc.title}</h2>
    <div class="meta"><strong>Recorded:</strong> ${inc.timestampDisplay} | <strong>${inc.targetLabel}:</strong> ${inc.targetHandleOrSender}</div>
    <p>${inc.summaryText}</p>
    ${inc.upiOrBankInfo ? `<p><strong>Financial / UPI Identifier:</strong> ${inc.upiOrBankInfo}</p>` : ''}
    ${inc.attachmentsSummary ? `<p><strong>Attached Artifacts:</strong> ${inc.attachmentsSummary}</p>` : ''}
    <div class="hash"><strong>SHA-256 Integrity Digest:</strong> ${inc.sha256Hash}</div>
  </div>`
    )
    .join('\n')}
  <div class="footer">
    Notice: This dossier was assembled client-side within SHEild Private Evidence Vault. Do not alter the SHA-256 digest lines before submitting to cybercrime.gov.in or your local Cyber Police Station.
  </div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${bundleName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  ur: 'ur-PK',
};

export function speakText(
  text: string,
  languageCode: string = 'en',
  rate: number = 1,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG_MAP[languageCode] || 'en-IN';
  utterance.rate = rate;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
