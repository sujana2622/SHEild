import React from 'react';

interface HelplineModalProps {
  tel: '1930' | '181' | '112' | null;
  onClose: () => void;
}

const HELPLINE_META: Record<'1930' | '181' | '112', { title: string; note: string }> = {
  '1930': {
    title: 'National Cyber Crime Reporting Helpline (1930)',
    note: 'Free, confidential 24x7 helpline for cyber fraud, extortion, blackmail, and unauthorized digital transactions.',
  },
  '181': {
    title: 'Women Helpline (181 — 24x7)',
    note: 'Immediate crisis support, counseling, and legal aid coordination specifically for women across India.',
  },
  '112': {
    title: 'All-India National Emergency Helpline (112)',
    note: 'Immediate police, ambulance, or physical safety emergency dispatch across India.',
  },
};

export const HelplineModal: React.FC<HelplineModalProps> = ({ tel, onClose }) => {
  if (!tel) return null;
  const info = HELPLINE_META[tel];

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 border border-surface-container-high">
        <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[24px]">support_agent</span>
            <h3 className="text-[18px] font-semibold text-primary">{info.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="text-[15px] text-on-surface-variant leading-relaxed">
          <p className="mb-3">
            You are about to connect to <strong className="text-on-surface">{tel}</strong>. {info.note}
          </p>
          <div className="p-3.5 bg-secondary-fixed text-on-secondary-fixed rounded-xl text-[12px]">
            <p className="font-semibold">What to have ready:</p>
            <ul className="list-disc list-inside mt-1 space-y-0.5">
              <li>Exact phone number, handle, or transaction ID (if financial)</li>
              <li>Platform name (WhatsApp, Instagram, UPI, SMS)</li>
              <li>Your location if immediate assistance is needed</li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-on-surface-variant hover:bg-surface-container-high text-[13px] font-medium cursor-pointer"
          >
            Cancel
          </button>
          <a
            href={`tel:${tel}`}
            onClick={onClose}
            className="px-5 py-2 bg-secondary text-on-secondary text-[13px] font-semibold rounded-full hover:bg-on-secondary-fixed-variant transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">call</span>
            <span>Call {tel} Now</span>
          </a>
        </div>
      </div>
    </div>
  );
};
