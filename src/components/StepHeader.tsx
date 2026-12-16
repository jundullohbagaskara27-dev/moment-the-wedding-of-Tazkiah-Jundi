import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface StepHeaderProps {
  currentStepIndex: number; // 0: camera, 1: edit, 2: voice, 3: form
  stepLabel: string;
  backLabel: string;
  onBack: () => void;
  dark?: boolean;
}

export const StepHeader: React.FC<StepHeaderProps> = ({
  currentStepIndex,
  stepLabel,
  backLabel,
  onBack,
  dark = false,
}) => {
  const totalSteps = 4;

  return (
    <header
      className={`flex items-center justify-between gap-4 px-4 py-3 ${
        dark
          ? 'bg-zinc-950/75 text-white backdrop-blur-md border-b border-white/10'
          : 'bg-[#FAF5ED]/85 text-[#253326] backdrop-blur-md border-b border-[#5A6B5C]/20'
      }`}
    >
      <button
        type="button"
        onClick={onBack}
        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
          dark
            ? 'text-white/90 hover:bg-white/10 focus-visible:outline-white'
            : 'text-zinc-700 hover:bg-zinc-200/60 focus-visible:outline-zinc-900'
        }`}
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{backLabel}</span>
      </button>

      <div className="flex flex-col items-center gap-1 min-w-0">
        <div
          className="flex items-center gap-2"
          role="progressbar"
          aria-valuenow={currentStepIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`Langkah ${currentStepIndex + 1} dari ${totalSteps}`}
        >
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const isActive = idx === currentStepIndex;
            const isDone = idx < currentStepIndex;
            return (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'w-6 bg-[#D91B3A]'
                    : isDone
                    ? dark
                      ? 'w-2 bg-white/80'
                      : 'w-2 bg-zinc-800'
                    : dark
                    ? 'w-2 bg-white/25'
                    : 'w-2 bg-zinc-300'
                }`}
              />
            );
          })}
        </div>
        <span
          className={`text-xs font-medium truncate ${
            dark ? 'text-white/75' : 'text-zinc-500'
          }`}
        >
          {stepLabel}
        </span>
      </div>

      <div className="w-[78px] shrink-0" aria-hidden="true" />
    </header>
  );
};
