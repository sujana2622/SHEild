import React from 'react';

interface SafeExitCoverProps {
  isOpen: boolean;
  onReturn: () => void;
}

export const SafeExitCover: React.FC<SafeExitCoverProps> = ({ isOpen, onReturn }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Weather and News Overview"
    >
      <div className="max-w-lg w-full flex flex-col items-center gap-4">
        <span className="material-symbols-outlined text-[52px] text-amber-500">wb_sunny</span>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
          Weather &amp; Daily Briefing
        </h2>
        <p className="text-base text-slate-600 leading-relaxed">
          Mostly sunny, 24°C in your region. Light breeze from the west at 11 km/h. Air quality index is moderate (AQI 68).
        </p>

        <div className="w-full grid grid-cols-3 gap-3 mt-4 text-left">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Tomorrow</span>
            <span className="text-sm font-semibold text-slate-800">26°C · Clear Skies</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Humidity</span>
            <span className="text-sm font-semibold text-slate-800 tabular-nums">52%</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Sunset</span>
            <span className="text-sm font-semibold text-slate-800 tabular-nums">5:54 PM</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReturn}
          className="mt-6 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
        >
          Return to Session
        </button>
      </div>
    </div>
  );
};
