import {
  AcademyLesson,
  ActivityLogItem,
  LanguageCode,
  ReadinessCheckItem,
  ThreatAnalysisResult,
  VaultIncident,
} from '../types/sheild';

export const GENERATED_IMAGES = {
  userAvatar: '/src/assets/images/sheild_user_avatar_1796055434889.jpg',
  academySpotlight: '/src/assets/images/academy_spotlight_woman_1796055435248.jpg',
  counselorMentor: '/src/assets/images/counselor_mentor_portrait_1796055435457.jpg',
  forensicPhone: '/src/assets/images/forensic_phone_shield_1796055452507.jpg',
  peerWorkshop: '/src/assets/images/peer_solidarity_workshop_1796055436640.jpg',
  evidenceDmPreview: '/src/assets/images/evidence_dm_preview_1796055437118.jpg',
};

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; nativeChip: string }> = [
  { code: 'en', label: 'English', nativeChip: 'English' },
  { code: 'hi', label: 'हिंदी / Hindi', nativeChip: 'हिंदी (Hindi)' },
  { code: 'te', label: 'తెలుగు / Telugu', nativeChip: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'தமிழ் / Tamil', nativeChip: 'தமிழ் (Tamil)' },
  { code: 'kn', label: 'ಕನ್ನಡ / Kannada', nativeChip: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', label: 'മലയാളം / Malayalam', nativeChip: 'മലയാളം (Malayalam)' },
  { code: 'bn', label: 'বাংলা / Bengali', nativeChip: 'বাংলা (Bengali)' },
  { code: 'mr', label: 'मराठी / Marathi', nativeChip: 'मराठी (Marathi)' },
  { code: 'ur', label: 'اردو / Urdu', nativeChip: 'اردو (Urdu)' },
];

export const HERO_GREETINGS: Record<LanguageCode, { greeting: string; subtitle: string }> = {
  en: {
    greeting: "Hello, Ananya! I'm SHEild.",
    subtitle:
      "I'm here to keep you safe, informed, and in control online. Your scans, vault items, and questions remain encrypted directly on your device.",
  },
  hi: {
    greeting: 'नमस्ते अनन्या! मैं SHEild हूँ।',
    subtitle:
      'मैं आपको ऑनलाइन सुरक्षित, जागरूक और नियंत्रण में रखने के लिए यहाँ हूँ। आपके स्कैन और साक्ष्य सीधे आपके डिवाइस पर सुरक्षित रहते हैं।',
  },
  te: {
    greeting: 'నమస్కారం అనన్య! నేను SHEild.',
    subtitle:
      'ఆన్‌లైన్‌లో మిమ్మల్ని సురక్షితంగా, అవగాహనతో ఉంచడానికి నేను ఇక్కడ ఉన్నాను. మీ స్కాన్‌లు మరియు సాక్ష్యాలు మీ పరికరంలోనే ఎన్‌క్రిప్ట్ చేయబడతాయి.',
  },
  ta: {
    greeting: 'வணக்கம் அனன்யா! நான் SHEild.',
    subtitle:
      'ஆன்லைனில் உங்களைப் பாதுகாப்பாகவும் விழிப்புணர்வுடனும் வைத்திருக்க நான் இங்கே இருக்கிறேன். உங்கள் தரவு உங்கள் சாதனத்திலேயே பாதுகாக்கப்படுகிறது.',
  },
  kn: {
    greeting: 'ನಮಸ್ಕಾರ ಅನನ್ಯ! ನಾನು SHEild.',
    subtitle:
      'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನಿಮ್ಮನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮತ್ತು ನಿಯಂತ್ರಣದಲ್ಲಿಡಲು ನಾನು ಇಲ್ಲಿದ್ದೇನೆ. ನಿಮ್ಮ ಸ್ಕ್ಯಾನ್‌ಗಳು ಮತ್ತು ಸಾಕ್ಷ್ಯಗಳು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.',
  },
  ml: {
    greeting: 'നമസ്കാരം അനന്യ! ഞാൻ SHEild ആണ്.',
    subtitle:
      'ഓൺലൈനിൽ നിങ്ങളെ സുരക്ഷിതയായി നിലനിർത്താൻ ഞാൻ ഇവിടെയുണ്ട്. നിങ്ങളുടെ സ്കാനുകളും തെളിവുകളും നിങ്ങളുടെ ഉപകരണത്തിൽ തന്നെ സുരക്ഷിതമാണ്.',
  },
  bn: {
    greeting: 'নমস্কার অনন্যা! আমি SHEild।',
    subtitle:
      'অনলাইনে আপনাকে নিরাপদ এবং নিয়ন্ত্রণে রাখতে আমি এখানে আছি। আপনার স্ক্যান এবং প্রমাণ আপনার ডিভাইসেই এনক্রিপ্ট করা থাকে।',
  },
  mr: {
    greeting: 'नमस्कार अनन्या! मी SHEild आहे.',
    subtitle:
      'तुम्हाला ऑनलाइन सुरक्षित आणि नियंत्रणात ठेवण्यासाठी मी येथे आहे. तुमचे स्कॅन आणि पुरावे थेट तुमच्या डिव्हाइसवर सुरक्षित राहतात.',
  },
  ur: {
    greeting: 'السلام علیکم اننیا! میں SHEild ہوں۔',
    subtitle:
      'میں آپ کو آن لائن محفوظ اور بااختیار رکھنے کے لیے یہاں ہوں۔ آپ کے تمام اسکین اور شواہد آپ کے آلے پر محفوظ رہتے ہیں۔',
  },
};

export const INITIAL_READINESS_CHECKS: ReadinessCheckItem[] = [
  {
    id: 'wa-2fa',
    title: 'WhatsApp Two-Step Active',
    subtitle: 'PIN verified 4 days ago',
    completed: true,
    points: 45,
  },
  {
    id: 'ig-lock',
    title: 'Instagram Profile Locked',
    subtitle: 'Non-followers cannot view photos',
    completed: true,
    points: 40,
  },
  {
    id: 'linkedin-vis',
    title: 'Review LinkedIn visibility & email privacy',
    subtitle: '1 Suggested Improvement',
    completed: false,
    points: 15,
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLogItem[] = [
  {
    id: 'act-1',
    title: 'Checked Suspicious SMS (+91 98765 43210)',
    timeDisplay: 'Today, 11:20 AM',
    description:
      'Detected as fake lottery gift scam. Low threat to your personal identity. Safely dismissed and blocked.',
    type: 'scan_safe',
  },
  {
    id: 'act-2',
    title: 'Saved Screenshot to Private Vault',
    timeDisplay: 'Yesterday, 4:45 PM',
    description:
      'Logged unsolicited Instagram direct message from @unknown_shadow. Sealed with SHA-256 integrity timestamp.',
    type: 'vault_saved',
  },
];

export const DEFAULT_SCANNER_SAMPLE =
  'Send your private pictures or I will share your photos and contact your employer within 2 hours. Do not block me or consequences will follow.';

export const DEFAULT_SCANNER_ANALYSIS: ThreatAnalysisResult = {
  riskLevel: 'CRITICAL',
  riskBadgeLabel: 'CRITICAL RISK',
  threatCategory: 'Cyber Extortion & Blackmail',
  plainLanguageMeaning:
    'This is a severe cyber extortion and blackmail attempt. The sender is attempting to induce panic through artificial urgency ("within 2 hours") and psychological coercion.',
  reassuranceStatement: 'You have done nothing wrong.',
  extractedOcrText: DEFAULT_SCANNER_SAMPLE,
  warningSigns: [
    {
      title: 'Coercion & Intimidation',
      description: 'Direct illegal demand for private imagery paired with reputation harm.',
      icon: 'crisis_alert',
    },
    {
      title: 'Artificial Time Pressure',
      description: '"2-hour" deadline engineered intentionally to impair rational deliberation.',
      icon: 'timer',
    },
    {
      title: 'Threat of Social & Workplace Exposure',
      description: 'Mentioning your employer and contacts to leverage social anxiety.',
      icon: 'share',
    },
    {
      title: 'Prohibition of Self-Defense',
      description: 'Specifically instructing you not to block them so they retain psychological control.',
      icon: 'block',
    },
  ],
  actionPlan: [
    {
      stepNumber: 1,
      title: 'DO NOT comply with their demands',
      description:
        'Never transfer money, passwords, or additional media. Blackmailers rarely stop after receiving an initial payload.',
      isUrgentReportStep: false,
    },
    {
      stepNumber: 2,
      title: 'Do not engage or argue',
      description:
        'Maintain total radio silence. Emotional responses confirm active vulnerability to the perpetrator.',
      isUrgentReportStep: false,
    },
    {
      stepNumber: 3,
      title: 'Preserve tamper-evident proof',
      description: 'Save this conversation with cryptographic hash timestamps before blocking.',
      isUrgentReportStep: false,
    },
    {
      stepNumber: 4,
      title: 'Lodge Official Citizen Cyber Report',
      description: 'Dial national helpline 1930 or initiate an anonymous e-complaint on cybercrime.gov.in.',
      isUrgentReportStep: true,
    },
  ],
  urlDetails: {
    isUrlEvaluated: true,
    inspectedUrl: 'https://pay-secure-kyc-update.com/login?token=89a7',
    diagnosis:
      'Domain mimics official banking KYC updates, registered only 3 days ago via anonymous registrar. Absence of valid Extended Validation certificate indicates severe credential harvesting intent.',
    homographStatus: 'Detected',
    alertScore: '89/100',
    sslStatus: 'Self-Signed',
  },
  recommendedHelpline: '1930',
};

export const INITIAL_VAULT_INCIDENTS: VaultIncident[] = [
  {
    id: 'inc-1',
    caseId: 'SH-2024-901',
    title: 'Instagram DM Blackmail & Impersonation',
    category: 'active_threat',
    categoryBadge: 'Critical Threat',
    platform: 'Instagram • Direct Message',
    timestampDisplay: 'Yesterday, Oct 24 • 9:42 PM IST',
    targetHandleOrSender: '@unknown_bot_9291',
    targetLabel: 'Target Handle',
    sha256Hash: 'e9a4f782b1c49a8032e8d71c99a01b2e4410d7e8a9c41f001122aabbccdd3c82',
    statusType: 'critical',
    summaryText:
      'Received extortion message threatening fabricated photo distribution and workplace contact unless demands are met within 2 hours.',
    attachmentsSummary: '3 Screenshots, 1 Chat Log, 1 Meta Tracer',
    selectedForBundle: true,
    sizeKb: 1840,
    assets: [
      {
        id: 'asset-1a',
        fileName: 'DM_Threat_Frame_01.png',
        type: 'image',
        badgeLabel: 'OCR Extracted',
        ocrSnippet: '"OCR: Pay transfer within 2 hours or your contacts receive these fabricated..."',
        previewImageUrl: GENERATED_IMAGES.evidenceDmPreview,
      },
      {
        id: 'asset-1b',
        fileName: 'Profile_Clone_Bio.png',
        type: 'image',
        badgeLabel: 'Profile Snapshot',
        ocrSnippet: '"OCR: Using victim photographs from public college portal with derogatory claims..."',
      },
      {
        id: 'asset-1c',
        fileName: 'Network_Header_Dump.json',
        type: 'metadata',
        badgeLabel: 'Metadata Tracer',
        ocrSnippet: 'Contains raw TCP/TLS headers matching cyber investigation standards.',
        metadataLines: [
          'Source Node: 157.240.231.35 (Meta CDN)',
          'Epoch TS: 1729800120.441',
          'Device Agent: Dalvik/2.1.0',
          'Flag: Tor Exit Hop Detected',
        ],
      },
    ],
  },
  {
    id: 'inc-2',
    caseId: 'SH-2024-884',
    title: 'WhatsApp OTP & Part-Time Job Offer Scam',
    category: 'financial_scam',
    categoryBadge: 'Financial Scam & Phishing',
    platform: 'WhatsApp Messaging',
    timestampDisplay: 'Oct 20, 2024 • 11:15 AM IST',
    targetHandleOrSender: '+91 94821 00219',
    targetLabel: 'Sender',
    sha256Hash: '7b29c11d4e882a01f98d03b71e2214a9c70f32b4d901a7e88c55001122334a19',
    statusType: 'reported',
    statusTitle: 'Status: Reported',
    statusSubtitle: 'Helpline 1930 (NCRP-2024-88419)',
    summaryText:
      'Unsolicited part-time task scam attempting to extract UPI verification PIN and upfront deposit.',
    upiOrBankInfo: 'earn-rewards-payee91@icici (Reported to RBI Cyber Cell)',
    attachmentsSummary: '2 Payment Gateway Screenshots, 1 Voice Note Recording (0:48s)',
    selectedForBundle: true,
    sizeKb: 1210,
    assets: [],
  },
  {
    id: 'inc-3',
    caseId: 'SH-2024-812',
    title: 'Facebook Fake Profile Using Personal Photos',
    category: 'impersonation',
    categoryBadge: 'Impersonation & Privacy Breach',
    platform: 'Facebook Platform',
    timestampDisplay: 'Oct 15, 2024 • 4:20 PM IST',
    targetHandleOrSender: 'Personal Likeness & WhatsApp DP',
    targetLabel: 'Impersonating',
    sha256Hash: '4d91a0e32c7718b29d04f11a65c8e33b9012f4a7c88d11223344556677889b04',
    statusType: 'in_review',
    statusTitle: 'Platform Takedown',
    statusSubtitle: 'In Review by Meta Safety Escalation',
    summaryText:
      'Clone account created using cropped profile photos from college alumni group. Grievance Officer takedown submitted.',
    attachmentsSummary: '2 Profile Screenshots, 1 URL Archive',
    selectedForBundle: false,
    sizeKb: 790,
    assets: [],
  },
];

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: 'lesson-1',
    title: 'Recognizing Impersonation on Messaging Apps',
    duration: '3 mins',
    languagesSummary: 'Available in 9 languages',
    summary:
      'Learn how attackers use temporary numbers and cloned profile photos of college friends to request urgent funds via UPI.',
    audioScript:
      'Attackers often copy a friend’s WhatsApp display photo onto an unknown number and message you claiming an urgent medical or UPI limit emergency. Always verify by calling your friend on their original saved number before sending any money or sharing an OTP.',
    quizQuestion:
      'A friend messages you from a new international number using their familiar profile picture, asking for Rs. 5,000 urgently via UPI. What is the safest first step?',
    quizOptions: [
      'Transfer Rs. 5,000 immediately to help them out',
      'Call your friend on their original saved phone number to verify',
      'Share your UPI PIN so they can pull the amount directly',
    ],
    correctOptionIndex: 1,
    explanation:
      'Calling their original saved number (or asking a question only they would know in person) immediately breaks impersonation scams.',
  },
  {
    id: 'lesson-2',
    title: 'Spotting Honeytrap & Loan App Extortion Tactics',
    duration: '3 mins',
    languagesSummary: 'Audio in Telugu, Hindi & English',
    summary:
      'Understand how predatory loan apps and online blackmailers manufacture artificial deadlines to trigger panic—and how to lock down evidence.',
    audioScript:
      'Extortionists rely on speed and fear, giving short two-hour deadlines and telling you not to block them. Never pay blackmail money—paying proves compliance and invites repeat demands. Capture screenshots with timestamps in your SHEild Evidence Vault, block the sender, and report to 1930 or cybercrime.gov.in.',
    quizQuestion:
      'If an anonymous account threatens to share morphed photos unless you pay within 2 hours, what should you NEVER do?',
    quizOptions: [
      'Save evidence screenshots in your Evidence Vault',
      'Pay the money or send additional private photos',
      'Call 1930 or file an anonymous report on cybercrime.gov.in',
    ],
    correctOptionIndex: 1,
    explanation:
      'Never pay or share more media. Paying does not stop extortion; preserving hashed evidence and reporting to 1930 stops the leverage.',
  },
  {
    id: 'lesson-3',
    title: 'Safe UPI QR Codes & "Receive Money" Traps',
    duration: '2.5 mins',
    languagesSummary: 'Audio in 9 languages',
    summary:
      'Why you never need to enter a UPI PIN or scan a QR code to receive money—and how to spot fake KYC verification links.',
    audioScript:
      'Remember one golden rule of UPI: you only enter your UPI PIN when money leaves your bank account, never when you are receiving money. Any link or caller asking you to scan a QR code or approve a collect request to claim a prize or refund is a scam.',
    quizQuestion:
      'A buyer on a marketplace sends you a QR code and says "Scan this and enter your UPI PIN to receive payment." What is happening?',
    quizOptions: [
      'A normal marketplace payout flow',
      'A scam attempt that will debit money from your account',
      'A bank KYC verification check',
    ],
    correctOptionIndex: 1,
    explanation:
      'Scanning a QR code and entering a UPI PIN ALWAYS sends money out of your account—it is never required to receive funds.',
  },
];
