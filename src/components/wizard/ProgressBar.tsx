'use client';

import { useResume } from '@/context/ResumeContext';
import type { WizardStep } from '@/types/resume';

const STEP_LABELS = [
  'Personal',
  'Links',
  'Education',
  'Certifications',
  'Experience',
  'Projects',
  'Skills',
  'Review',
] as const;

function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default function ProgressBar() {
  const { currentStep, completedSteps, goToStep } = useResume();

  return (
    <nav aria-label="Wizard progress" className="w-full">
      {/* Desktop view */}
      <ol className="hidden md:flex items-center justify-between w-full">
        {STEP_LABELS.map((label, idx) => {
          const stepNum = (idx + 1) as WizardStep;
          const isCompleted = completedSteps.has(stepNum);
          const isCurrent = currentStep === stepNum;
          const isFuture = !isCompleted && !isCurrent;
          const isLastStep = stepNum === STEP_LABELS.length;

          return (
            <li
              key={stepNum}
              className="flex items-center flex-1 last:flex-none"
            >
              <button
                type="button"
                onClick={() => goToStep(stepNum)}
                className="group flex flex-col items-center cursor-pointer rounded-md px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#33415C] focus-visible:ring-offset-2"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Go to step ${stepNum}: ${label}${isCompleted ? ' (completed)' : ''}`}
              >
                {/* Circle */}
                <span
                  className={`flex items-center justify-center w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                    isCompleted
                      ? `bg-[#33415C] text-white group-hover:bg-[#2a3650]${
                          isCurrent ? ' ring-2 ring-[#33415C]/30 ring-offset-2' : ''
                        }`
                      : isCurrent
                        ? 'bg-[#33415C] text-white ring-2 ring-[#33415C]/30 ring-offset-2'
                        : 'border-2 border-[#E4E4DF] text-[#6B6B63] group-hover:border-[#33415C] group-hover:text-[#33415C]'
                  }`}
                >
                  {isCompleted ? <CheckIcon /> : stepNum}
                </span>

                {/* Label */}
                <span
                  className={`mt-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    isFuture
                      ? 'text-[#6B6B63] group-hover:text-[#1C1C1A]'
                      : 'text-[#1C1C1A]'
                  }`}
                >
                  {label}
                </span>
              </button>

              {/* Connecting line */}
              {!isLastStep && (
                <div
                  className={`flex-1 h-0.5 mx-3 mt-[-1.25rem] ${
                    isCompleted ? 'bg-[#33415C]' : 'bg-[#E4E4DF]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile view */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto py-0.5">
        {STEP_LABELS.map((label, idx) => {
          const stepNum = (idx + 1) as WizardStep;
          const isCurrent = currentStep === stepNum;
          const isCompleted = completedSteps.has(stepNum);

          return (
            <button
              key={stepNum}
              type="button"
              onClick={() => goToStep(stepNum)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[#33415C] text-white'
                  : isCompleted
                    ? 'bg-[#33415C]/10 text-[#33415C] hover:bg-[#33415C]/20'
                    : 'border border-[#E4E4DF] text-[#6B6B63] hover:border-[#33415C] hover:text-[#1C1C1A]'
              }`}
            >
              {stepNum}. {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
