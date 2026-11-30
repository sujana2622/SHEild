import React from 'react';

interface FooterProps {
  onSafeExit: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSafeExit }) => {
  return (
    <footer className="w-full bg-surface-container-low text-on-surface-variant mt-10 shadow-[0_-1px_12px_rgba(76,29,149,0.03)]">
      <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-[13px]">
            <span className="flex items-center gap-1 text-on-surface">
              <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
              100% Client-Side Encryption Available
            </span>
            <span className="text-outline-variant hidden sm:inline" aria-hidden="true">
              •
            </span>
            <span>Zero AI Model Training on Private Data</span>
            <span className="text-outline-variant hidden sm:inline" aria-hidden="true">
              •
            </span>
            <span className="flex items-center gap-1">
              Verified Helplines:{' '}
              <span className="font-medium text-on-surface tabular-nums">1930 (Cyber)</span> |{' '}
              <span className="font-medium text-on-surface tabular-nums">181 (Women)</span> |{' '}
              <span className="font-medium text-on-surface tabular-nums">112 (Police)</span>
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onSafeExit}
              title="Instantly hide this page (Shortcut: Esc)"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-surface-container-highest hover:bg-secondary-fixed text-on-surface hover:text-on-secondary-fixed text-[12px] font-semibold rounded-full transition-all group shadow-sm whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary group-hover:rotate-45 transition-transform">
                power_settings_new
              </span>
              <span>Quick Close / Safe Exit (Esc)</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
