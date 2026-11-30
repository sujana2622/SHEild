import React, { useState } from 'react';
import { LanguageCode } from '../types/sheild';
import { ACADEMY_LESSONS, GENERATED_IMAGES } from '../data/mockData';
import { speakText, stopSpeech } from '../utils/crypto';

interface SafetyAcademyViewProps {
  language: LanguageCode;
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const SafetyAcademyView: React.FC<SafetyAcademyViewProps> = ({
  language,
  completedLessons,
  onCompleteLesson,
  onShowToast,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const handleToggleAudio = (lessonId: string, script: string) => {
    if (playingId === lessonId) {
      stopSpeech();
      setPlayingId(null);
      return;
    }
    setPlayingId(lessonId);
    const ok = speakText(script, language, 1, () => setPlayingId(null));
    if (!ok) {
      setPlayingId(null);
      onShowToast('Speech synthesis unavailable in this browser.', 'volume_off');
    }
  };

  const handleSelectOption = (lessonId: string, idx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [lessonId]: idx }));
    if (idx === correctIdx && !completedLessons.includes(lessonId)) {
      onCompleteLesson(lessonId);
      onShowToast('Lesson badge earned! Great awareness.', 'verified');
    }
  };

  return (
    <div className="max-w-[1180px] mx-auto px-4 md:px-8 lg:px-12 py-6 md:py-8 w-full flex flex-col gap-6">
      <div className="bg-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8">
          <div className="inline-flex items-center gap-1.5 text-primary text-[11px] font-semibold mb-1">
            <span className="material-symbols-outlined text-[16px]">school</span>
            <span>Safety Academy · Bite-Sized Audio &amp; Quizzes</span>
          </div>
          <h1 className="text-[28px] md:text-[32px] font-bold text-primary tracking-tight">
            Learn Digital Safety
          </h1>
          <p className="text-[15px] text-on-surface-variant mt-1 max-w-2xl leading-relaxed">
            Calm, 3-minute audio stories and scenario quizzes designed to help you spot impersonation, honeytraps, and UPI scams before they strike.
          </p>
          <div className="mt-3 text-[13px] font-semibold text-primary tabular-nums">
            Completed Badges: {completedLessons.length} / {ACADEMY_LESSONS.length}
          </div>
        </div>
        <div className="lg:col-span-4 h-40 rounded-xl overflow-hidden shadow-sm">
          <img
            src={GENERATED_IMAGES.peerWorkshop}
            alt="Women learning digital safety tools together"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {ACADEMY_LESSONS.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const chosen = selectedAnswers[lesson.id];
          const isPlaying = playingId === lesson.id;

          return (
            <article
              key={lesson.id}
              className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col gap-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-on-surface-variant">
                    <span className="font-semibold text-primary">
                      0{index + 1}. {lesson.duration}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.languagesSummary}</span>
                    {isCompleted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-[15px]">verified</span>
                          Completed
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="text-[20px] font-semibold text-primary mt-0.5">{lesson.title}</h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleAudio(lesson.id, lesson.audioScript)}
                  className="px-4 py-2 rounded-full bg-surface-container-high hover:bg-primary-fixed text-primary text-[13px] font-semibold flex items-center gap-1.5 self-start cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isPlaying ? 'stop' : 'headphones'}
                  </span>
                  <span>{isPlaying ? 'Stop Lesson Audio' : 'Play Audio Lesson'}</span>
                </button>
              </div>

              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                {lesson.summary}
              </p>

              <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-2.5">
                <div className="text-[13px] font-semibold text-on-surface">
                  Quick Scenario Check: {lesson.quizQuestion}
                </div>
                <div className="flex flex-col gap-2">
                  {lesson.quizOptions.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === lesson.correctOptionIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          handleSelectOption(lesson.id, optIdx, lesson.correctOptionIndex)
                        }
                        className={`p-3 rounded-xl text-left text-[13px] transition-colors cursor-pointer ${
                          isSelected
                            ? isCorrect
                              ? 'bg-emerald-100 text-emerald-900 font-semibold'
                              : 'bg-secondary-fixed text-on-secondary-fixed font-semibold'
                            : 'bg-surface-container-lowest hover:bg-surface-container-high text-on-surface'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {chosen !== undefined && (
                  <p className="text-[12px] text-primary font-medium pt-1">
                    {lesson.explanation}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
