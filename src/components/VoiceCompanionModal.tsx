import React, { useEffect, useState } from 'react';
import { AppRoute, LanguageCode } from '../types/sheild';
import { LANGUAGE_OPTIONS } from '../data/mockData';
import { speakText, stopSpeech } from '../utils/crypto';

interface VoiceCompanionModalProps {
  isOpen: boolean;
  initialPrompt?: string;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
  };
}
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const VoiceCompanionModal: React.FC<VoiceCompanionModalProps> = ({
  isOpen,
  initialPrompt,
  language,
  onLanguageChange,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reply, setReply] = useState<{
    replyText: string;
    suggestedActionLabel?: string;
    suggestedRoute?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen && initialPrompt) {
      setQuery(initialPrompt);
      void submitQuery(initialPrompt);
    }
    if (!isOpen) {
      stopSpeech();
      setIsSpeaking(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  if (!isOpen) return null;

  const submitQuery = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setErrorMsg(null);
    stopSpeech();
    setIsSpeaking(false);

    try {
      const res = await fetch('/api/voice-companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach SHEild Voice Companion.');
      }
      setReply(data);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMic = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg('Browser microphone speech recognition is unavailable here—please type or tap a quick prompt below.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setErrorMsg(null);
    const recognition = new SpeechRec();
    const langMap: Record<LanguageCode, string> = {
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
    recognition.lang = langMap[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setQuery(transcript);
        void submitQuery(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setErrorMsg('Could not capture voice audio. You can type your question directly below.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  const handlePlayReply = () => {
    if (!reply?.replyText) return;
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    const ok = speakText(reply.replyText, language, 1, () => setIsSpeaking(false));
    if (!ok) {
      setIsSpeaking(false);
      setErrorMsg('Speech synthesis is not supported in this browser.');
    }
  };

  const validRoutes: AppRoute[] = [
    'dashboard',
    'ai-threat-scanner',
    'evidence-vault',
    'identity-protection',
    'reporting-and-help',
    'safety-academy',
  ];

  const handleNavigateSuggested = () => {
    if (reply?.suggestedRoute && validRoutes.includes(reply.suggestedRoute as AppRoute)) {
      onNavigate(reply.suggestedRoute as AppRoute);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl shadow-xl max-w-lg w-full p-6 flex flex-col gap-4 border border-surface-container-high max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-tertiary-fixed text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">record_voice_over</span>
            </div>
            <div>
              <h3 className="text-[18px] font-semibold text-primary leading-tight">
                SHEild Voice Companion
              </h3>
              <span className="text-[11px] text-on-surface-variant">
                Private, calm guidance in your language
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice assistant"
            className="p-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Language Quick Selector */}
        <div className="flex items-center justify-between bg-surface-container-low rounded-xl px-3.5 py-2">
          <span className="text-[12px] font-medium text-on-surface-variant">Response Language</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
            className="text-[12px] font-semibold text-primary bg-transparent focus:outline-none cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mic + Input Bar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMic}
            aria-label="Speak into microphone"
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all shadow-sm cursor-pointer ${
              isListening
                ? 'bg-secondary text-on-secondary scale-105'
                : 'bg-primary-container text-on-primary hover:bg-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {isListening ? 'graphic_eq' : 'mic'}
            </span>
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void submitQuery(query);
            }}
            placeholder={
              isListening ? 'Listening...' : 'Ask calmly: e.g. "How do I report blackmail on 1930?"'
            }
            className="flex-1 bg-surface-container-low text-on-surface px-4 py-3 rounded-xl text-[14px] focus:outline-none focus:ring-2 focus:ring-primary-fixed-dim"
          />
          <button
            type="button"
            disabled={isLoading || !query.trim()}
            onClick={() => void submitQuery(query)}
            className="px-4 py-3 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isLoading ? 'Thinking...' : 'Ask'}
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-1.5">
          {[
            'How do I report blackmail on 1930?',
            'Someone is impersonating me on Instagram',
            'Is a KYC update SMS link safe?',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setQuery(preset);
                void submitQuery(preset);
              }}
              className="text-[11px] font-medium bg-surface-container-high hover:bg-primary-fixed text-primary px-3 py-1 rounded-full transition-colors cursor-pointer"
            >
              “{preset}”
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container text-[13px]">
            {errorMsg}
          </div>
        )}

        {isLoading && (
          <div className="p-4 rounded-xl bg-surface-container-low flex items-center gap-3 text-[13px] text-on-surface-variant">
            <span className="material-symbols-outlined text-primary animate-spin">progress_activity</span>
            <span>Preparing calm, clear guidance...</span>
          </div>
        )}

        {reply && !isLoading && (
          <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-primary">SHEild Guidance</span>
              <button
                type="button"
                onClick={handlePlayReply}
                className="flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isSpeaking ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
              </button>
            </div>
            <p className="text-[14px] text-on-surface leading-relaxed">{reply.replyText}</p>
            {reply.suggestedRoute && validRoutes.includes(reply.suggestedRoute as AppRoute) && (
              <button
                type="button"
                onClick={handleNavigateSuggested}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-container text-on-primary text-[12px] font-semibold hover:bg-primary transition-colors cursor-pointer"
              >
                <span>{reply.suggestedActionLabel || 'Open Recommended Tool'}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
