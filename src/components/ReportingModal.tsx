import React from 'react';
import { AppRoute } from '../types/sheild';

interface ReportingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFullReporting: () => void;
}

export const ReportingModal: React.FC<ReportingModalProps> = ({
  isOpen,
  onClose,
  onOpenFullReporting,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-xl shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-surface-container pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[24px]">gavel</span>
            <h2 className="text-[18px] font-semibold text-on-surface">Official Reporting Guide</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reporting guide"
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-3 bg-secondary-fixed/40 rounded-lg text-on-secondary-fixed text-[13px] flex items-start gap-2">
          <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
            verified
          </span>
          <span>
            Your safety comes first. In India, reporting cyber harassment and extortion is legally protected with anonymity provisions.
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[15px] font-bold text-primary">Call Cyber Helpline: 1930</span>
              <span className="text-[13px] text-on-surface-variant">
                Citizen Financial Cyber Fraud &amp; Threat Helpline (24/7 Toll-Free)
              </span>
            </div>
            <a
              href="tel:1930"
              className="px-4 py-1.5 bg-primary text-on-primary rounded-full text-[12px] font-semibold shrink-0 hover:bg-primary-container transition-colors whitespace-nowrap"
            >
              Dial 1930
            </a>
          </div>

          <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[15px] font-bold text-secondary">
                Women in Distress Helpline: 181
              </span>
              <span className="text-[13px] text-on-surface-variant">
                Immediate emergency response and legal guidance for women
              </span>
            </div>
            <a
              href="tel:181"
              className="px-4 py-1.5 bg-secondary text-on-secondary rounded-full text-[12px] font-semibold shrink-0 hover:opacity-95 transition-colors whitespace-nowrap"
            >
              Dial 181
            </a>
          </div>

          <div className="p-3 bg-surface-container-low rounded-xl flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-bold text-on-surface">
                National Cyber Crime Portal
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                Official Gov Portal
              </span>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              File an online complaint specifically under &lsquo;Report Crime Against Women/Children&rsquo; or report anonymously.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 bg-surface-container-high hover:bg-surface-dim text-on-surface text-[12px] rounded-lg flex items-center justify-center gap-1 font-semibold transition-colors whitespace-nowrap"
              >
                <span>Open cybercrime.gov.in</span>
                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullReporting();
                }}
                className="flex-1 py-2 px-3 bg-primary-container hover:bg-primary text-on-primary text-[12px] rounded-lg flex items-center justify-center gap-1 font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">edit_document</span>
                <span>Draft Complaint Narrative</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-surface-container">
          <span className="text-[11px] text-on-surface-variant flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
            No data sent without your confirmation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
