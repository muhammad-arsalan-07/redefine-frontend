'use client';

import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Button } from '@/components/ui/Button';
import {
  PROGRAM_IMAGE_ACCEPT,
  PROGRAM_IMAGE_HELPER,
  validateProgramImageFile,
} from '@/lib/validation/program-image';

export interface ProgramImageValue {
  file: File | null;
  remove: boolean;
  error: string | null;
  previewUrl: string | null;
}

export const EMPTY_PROGRAM_IMAGE_VALUE: ProgramImageValue = {
  file: null,
  remove: false,
  error: null,
  previewUrl: null,
};

interface ProgramImageFieldProps {
  currentImageUrl: string | null;
  value: ProgramImageValue;
  onChange: (value: ProgramImageValue) => void;
  disabled?: boolean;
}

export function ProgramImageField({
  currentImageUrl,
  value,
  onChange,
  disabled = false,
}: ProgramImageFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    return () => {
      if (value.previewUrl) URL.revokeObjectURL(value.previewUrl);
    };
    // We only want to revoke on unmount; previewUrl changes are handled on replace.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = '';
  };

  const setPreview = (file: File | null, remove: boolean, error: string | null) => {
    if (value.previewUrl) URL.revokeObjectURL(value.previewUrl);
    const previewUrl = file ? URL.createObjectURL(file) : null;
    onChange({ file, remove, error, previewUrl });
  };

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled) return;
    setIsChecking(true);
    const error = await validateProgramImageFile(file);
    setIsChecking(false);
    if (error) {
      clearInput();
      if (value.previewUrl) URL.revokeObjectURL(value.previewUrl);
      onChange({ file: null, remove: value.remove, error, previewUrl: null });
      return;
    }
    clearInput();
    setPreview(file, false, null);
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    void handleFile(file);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const onRemove = () => {
    clearInput();
    if (value.previewUrl) URL.revokeObjectURL(value.previewUrl);
    // If there was a pending file, just clear it; if showing current image, mark removal.
    if (value.file) {
      onChange({ file: null, remove: currentImageUrl ? false : false, error: null, previewUrl: null });
      return;
    }
    onChange({ file: null, remove: Boolean(currentImageUrl), error: null, previewUrl: null });
  };

  const onReplaceClick = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const hasCurrentImage = Boolean(currentImageUrl) && !value.remove && !value.file;
  const hasPendingImage = Boolean(value.file && value.previewUrl);
  const showEmpty = !hasCurrentImage && !hasPendingImage;

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-navy-900">
        Program image <span className="font-normal text-muted">(optional)</span>
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={PROGRAM_IMAGE_ACCEPT}
        className="sr-only"
        disabled={disabled || isChecking}
        onChange={onInputChange}
      />

      {hasCurrentImage ? (
        <div className="rounded-md border border-line bg-surface-muted p-3">
          <div className="overflow-hidden rounded-md border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element -- private/no-store API preview with cache-busting query; next/image optimization is counterproductive */}
            <img
              src={currentImageUrl!}
              alt="Current program image"
              width={1200}
              height={750}
              className="aspect-[16/10] w-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={disabled || isChecking} onClick={onReplaceClick}>
              Replace
            </Button>
            <Button type="button" size="sm" variant="ghost" disabled={disabled || isChecking} onClick={onRemove}>
              Remove
            </Button>
          </div>
        </div>
      ) : null}

      {hasPendingImage ? (
        <div className="rounded-md border border-line bg-surface-muted p-3">
          <div className="overflow-hidden rounded-md border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img
              src={value.previewUrl!}
              alt="Selected program image preview"
              width={1200}
              height={750}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={disabled || isChecking} onClick={onReplaceClick}>
              Replace
            </Button>
            <Button type="button" size="sm" variant="ghost" disabled={disabled || isChecking} onClick={onRemove}>
              Remove
            </Button>
          </div>
        </div>
      ) : null}

      {showEmpty ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload program image"
          aria-describedby={`${inputId}-help`}
          className={`rounded-md border border-dashed px-4 py-6 text-center text-sm transition-colors ${
            isDragging ? 'border-accent-500 bg-accent-50/40' : 'border-line bg-surface-muted'
          } ${disabled ? 'opacity-60' : 'cursor-pointer hover:border-accent-400'}`}
          onClick={() => !disabled && !isChecking && inputRef.current?.click()}
          onKeyDown={(event) => {
            if (disabled || isChecking) return;
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
        >
          <p className="font-medium text-navy-900">
            {isChecking ? 'Checking image…' : 'Choose an image or drag it here'}
          </p>
          <p id={`${inputId}-help`} className="mt-1 text-muted">
            {PROGRAM_IMAGE_HELPER}
          </p>
          {value.remove && currentImageUrl ? (
            <p className="mt-2 text-xs text-amber-700">Current image will be removed when you save.</p>
          ) : null}
        </div>
      ) : null}

      {!showEmpty ? (
        <p className="text-xs text-muted">{PROGRAM_IMAGE_HELPER}</p>
      ) : null}

      {value.error ? (
        <p role="alert" className="text-sm text-danger">
          {value.error}
        </p>
      ) : null}
    </div>
  );
}
