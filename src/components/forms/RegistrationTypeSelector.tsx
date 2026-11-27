'use client';

import { useRef, type KeyboardEvent } from 'react';
import { Building2, User } from 'lucide-react';
import { buttonStyles } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { RegistrationType } from '@/lib/validation/schemas';

export interface RegistrationTypeSelectorProps {
  value: RegistrationType;
  onChange: (value: RegistrationType) => void;
}

const options: { value: RegistrationType; label: string; icon: typeof User }[] = [
  { value: 'individual', label: 'Register as Trainer', icon: User },
  { value: 'institute', label: 'Register as Institute', icon: Building2 },
];

/**
 * Two-option segmented radiogroup (CR-03).
 *
 * Uses roving tabindex so the group is a single tab stop; arrow keys, Home and
 * End move between options without scrolling the page.
 */
export function RegistrationTypeSelector({ value, onChange }: RegistrationTypeSelectorProps) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectByIndex(index: number): void {
    const option = options[index];
    if (!option) return;

    onChange(option.value);
    optionRefs.current[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    const lastIndex = options.length - 1;
    let nextIndex: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    // Arrow keys must not scroll the page while moving inside the radiogroup.
    event.preventDefault();
    selectByIndex(nextIndex);
  }

  return (
    <div role="radiogroup" aria-label="Registration type" className="grid gap-3 sm:grid-cols-2">
      {options.map((option, index) => {
        const Icon = option.icon;
        const selected = value === option.value;

        return (
          <button
            key={option.value}
            ref={(element) => {
              optionRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              buttonStyles({ variant: selected ? 'secondary' : 'outline', size: 'sm' }),
              'w-full justify-start gap-3 px-4 text-left',
              !selected &&
                'border-line bg-white text-navy-900 hover:border-indigo-600 hover:bg-white hover:text-indigo-600',
            )}
          >
            <span
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                selected ? 'bg-white/15 text-white' : 'bg-surface text-navy-900',
              )}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
