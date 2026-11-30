import React, { useState } from 'react';
import { AppRoute, LanguageCode } from '../types/sheild';
import { GENERATED_IMAGES, LANGUAGE_OPTIONS } from '../data/mockData';

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  accessibilityMode: boolean;
  onToggleAccessibility: () => void;
  onOpenVoiceModal: () => void;
  onOpenHelpline: (tel: '1930' | '181' | '112') => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'dashboard', label: 'Dashboard' },
  { route: 'ai-threat-scanner', label: 'AI Threat Scanner' },
  { route: 'evidence-vault', label: 'Evidence Vault' },
  { route: 'identity-protection', label: 'Identity Protection' },
  { route: 'reporting-and-help', label: 'Reporting & Help' },
  { route: 'safety-academy', label: 'Safety Academy' },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  language,
  onLanguageChange,
  accessibilityMode,
  onToggleAccessibility,
  onOpenVoiceModal,
  onOpenHelpline,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(76,29,149,0.05)]">
      <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12">
        <div className="h-20 flex items-center justify-between gap-4">
          {/* Left: Brand & Nav */}
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="flex items-center gap-2.5 group shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 2.5L4.5 5.8V11.4C4.5 16.3 7.7 20.8 12 22C16.3 20.8 19.5 16.3 19.5 11.4V5.8L12 2.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.5 12.2L11.3 14L15 10"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-[18px] font-bold text-primary tracking-tight leading-none whitespace-nowrap">
                  SHEild
                </span>
                <span className="text-[11px] text-on-surface-variant font-medium mt-0.5 whitespace-nowrap">
                  Digital Safety Companion
                </span>
              </div>
            </button>

            <div className="h-6 w-px bg-surface-container-high hidden xl:block shrink-0" />

            <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.route)}
                    className={`px-3.5 py-2 rounded-full text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                        : 'text-on-surface-variant font-medium hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden lg:flex items-center bg-surface-container-low rounded-full px-2.5 py-1.5">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant mr-1">
                language
              </span>
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="text-[11px] font-semibold bg-transparent text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleAccessibility}
              aria-pressed={accessibilityMode}
              aria-label="Toggle Accessibility Mode"
              title="Toggle High-Contrast Accessibility Mode"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                accessibilityMode
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">contrast</span>
              <span className="text-[11px] font-semibold hidden md:inline">Accessibility</span>
            </button>

            <button
              type="button"
              onClick={onOpenVoiceModal}
              className="flex items-center gap-1.5 bg-tertiary-fixed text-primary px-3.5 py-1.5 rounded-full shadow-[0_4px_16px_-2px_rgba(76,29,149,0.08)] hover:bg-primary-fixed transition-all group whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px] text-secondary group-hover:scale-110 transition-transform">
                mic
              </span>
              <span className="text-[11px] font-semibold tracking-wide">Voice Assistant</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenHelpline('1930')}
              className="hidden 2xl:flex items-center gap-1 bg-secondary-fixed text-on-secondary-fixed px-3 py-1.5 rounded-full hover:bg-secondary-fixed-dim/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Immediate Helplines"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary font-semibold">
                sos
              </span>
              <span className="text-[11px] font-semibold tabular-nums">112 | 1930 | 181</span>
            </button>

            <div className="flex items-center gap-2 pl-1 shrink-0">
              <div className="relative flex items-center justify-center">
                <img
                  alt="Safe Session Profile"
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-surface-container-high"
                  src={GENERATED_IMAGES.userAvatar}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-[11px] font-semibold text-on-surface leading-tight whitespace-nowrap">
                  Safe Session
                </span>
                <span className="text-[10px] text-on-surface-variant leading-tight whitespace-nowrap">
                  Protected &amp; Private
                </span>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="xl:hidden p-2 rounded-full bg-surface-container-low text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden pb-4 pt-2 border-t border-surface-container-high flex flex-col gap-2">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNavClick(item.route)}
                    className={`px-3 py-2 rounded-xl text-[13px] text-left transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-primary-container text-on-primary font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center bg-surface-container-low rounded-full px-3 py-1.5">
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant mr-1.5">
                  language
                </span>
                <select
                  aria-label="Select Language Mobile"
                  value={language}
                  onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                  className="text-[12px] font-medium bg-transparent text-on-surface focus:outline-none"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenHelpline('1930');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1 bg-secondary-fixed text-on-secondary-fixed px-3 py-1.5 rounded-full text-[11px] font-semibold"
              >
                <span className="material-symbols-outlined text-[15px] text-secondary">sos</span>
                <span>112 | 1930 | 181</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
