'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  createInstituteProgram,
  deleteInstituteProgram,
  getInstituteProgramOptions,
  removeInstituteProgramImage,
  updateInstituteProgram,
  uploadInstituteProgramImage,
} from '@/lib/api/institute';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import {
  EMPTY_PROGRAM_IMAGE_VALUE,
  ProgramImageField,
  type ProgramImageValue,
} from '@/components/programs/ProgramImageField';
import { ConfirmDialog } from '@/lib/institute-shared-components';
import {
  buildInstituteProgramPayload,
  instituteProgramSchema,
  toInstituteProgramFormValues,
  type InstituteProgramFormValues,
} from '@/lib/validation/institute-program';
import type { InstituteProgram, ProgramReference } from '@/types/institute';

const EMPTY_VALUES: InstituteProgramFormValues = {
  title: '',
  categoryId: '',
  description: '',
  startDate: '',
  startTime: '',
  locationId: '',
  totalSeats: 1,
  totalDays: 1,
  price: 0,
};

interface ProgramOption {
  id: string;
  name: string;
}

function toOption(item: ProgramReference): ProgramOption {
  return { id: item.id, name: item.name };
}

function missingReferenceMessage(
  label: 'category' | 'location',
  selectedId: string,
  options: ProgramOption[],
  loaded: boolean,
): string | null {
  if (!loaded || !selectedId) return null;
  return options.some((option) => option.id === selectedId)
    ? null
    : `The saved ${label} is no longer available. Select another ${label}.`;
}

export interface InstituteProgramFormProps {
  /** Existing program for edit mode. Omit for create mode. */
  program?: InstituteProgram;
}

/**
 * Institute create/edit form. It loads backend-managed categories and locations
 * and submits only categoryId/locationId references.
 */
export function InstituteProgramForm({ program }: InstituteProgramFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [imageActionError, setImageActionError] = useState<string | null>(null);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [savedProgramId, setSavedProgramId] = useState<string | null>(program?.id ?? null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(program?.imageUrl ?? null);
  const [image, setImage] = useState<ProgramImageValue>(EMPTY_PROGRAM_IMAGE_VALUE);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [categories, setCategories] = useState<ProgramOption[]>(
    program?.category ? [{ id: program.category.id, name: program.category.name }] : [],
  );
  const [locations, setLocations] = useState<ProgramOption[]>(
    program?.location ? [{ id: program.location.id, name: program.location.name }] : [],
  );
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [optionsLoaded, setOptionsLoaded] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InstituteProgramFormValues>({
    resolver: zodResolver(instituteProgramSchema) as unknown as Resolver<InstituteProgramFormValues>,
    defaultValues: program ? toInstituteProgramFormValues(program) : EMPTY_VALUES,
  });

  const selectedCategoryId = watch('categoryId');
  const selectedLocationId = watch('locationId');

  useEffect(() => {
    let active = true;
    setOptionsLoading(true);
    setOptionsError(null);

    getInstituteProgramOptions()
      .then((options) => {
        if (!active) return;
        setCategories(options.categories.map(toOption));
        setLocations(options.locations.map(toOption));
        setOptionsLoaded(true);
        const current = getValues();
        setValue('categoryId', current.categoryId, { shouldDirty: false });
        setValue('locationId', current.locationId, { shouldDirty: false });
      })
      .catch((error) => {
        if (!active) return;
        setOptionsError(getErrorMessage(error, 'Unable to load categories and locations.'));
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [getValues, setValue]);

  const missingCategory = missingReferenceMessage('category', selectedCategoryId, categories, optionsLoaded);
  const missingLocation = missingReferenceMessage('location', selectedLocationId, locations, optionsLoaded);
  const hasNoOptions = optionsLoaded && (categories.length === 0 || locations.length === 0);
  const categoryOptions =
    missingCategory && selectedCategoryId
      ? [
          {
            id: selectedCategoryId,
            name: `${program?.category?.id === selectedCategoryId ? program.category.name : 'Saved category'} (unavailable)`,
          },
          ...categories,
        ]
      : categories;
  const locationOptions =
    missingLocation && selectedLocationId
      ? [
          {
            id: selectedLocationId,
            name: `${program?.location?.id === selectedLocationId ? program.location.name : 'Saved location'} (unavailable)`,
          },
          ...locations,
        ]
      : locations;

  const busy = isSubmitting || isImageUploading || isDeleting;
  const hasPendingImageAction = Boolean(image.file) || image.remove;

  const performImageAction = async (programId: string) => {
    if (image.file) {
      setIsImageUploading(true);
      try {
        const updated = await uploadInstituteProgramImage(programId, image.file);
        setCurrentImageUrl(updated.imageUrl ?? null);
        setImage(EMPTY_PROGRAM_IMAGE_VALUE);
        setImageActionError(null);
        return true;
      } catch (error) {
        if (isApiError(error) && error.status === 401) {
          router.replace('/institute/login');
          return false;
        }
        setImageActionError(
          getErrorMessage(error, 'The program was saved, but the image could not be uploaded.'),
        );
        return false;
      } finally {
        setIsImageUploading(false);
      }
    }

    if (image.remove) {
      setIsImageUploading(true);
      try {
        const updated = await removeInstituteProgramImage(programId);
        setCurrentImageUrl(updated.imageUrl ?? null);
        setImage(EMPTY_PROGRAM_IMAGE_VALUE);
        setImageActionError(null);
        return true;
      } catch (error) {
        if (isApiError(error) && error.status === 401) {
          router.replace('/institute/login');
          return false;
        }
        setImageActionError(
          getErrorMessage(error, 'The program was saved, but the image could not be removed.'),
        );
        return false;
      } finally {
        setIsImageUploading(false);
      }
    }

    return true;
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setImageActionError(null);
    if (image.error) return;
    if (missingCategory || missingLocation) {
      setSubmitError(missingCategory ?? missingLocation);
      return;
    }
    if (hasNoOptions) return;

    let programId = savedProgramId ?? program?.id ?? null;
    try {
      const payload = buildInstituteProgramPayload(values);
      if (programId) {
        await updateInstituteProgram(programId, payload);
      } else {
        const created = await createInstituteProgram(payload);
        programId = created.id;
        setSavedProgramId(created.id);
      }
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        router.replace('/institute/login');
        return;
      }
      setSubmitError(getErrorMessage(error, 'Unable to save this program. Please try again.'));
      return;
    }

    if (!programId) return;

    if (hasPendingImageAction) {
      const ok = await performImageAction(programId);
      if (!ok) return;
    }

    router.push('/institute/programs');
    router.refresh();
  });

  const retryImageAction = async () => {
    const programId = savedProgramId ?? program?.id;
    if (!programId || !hasPendingImageAction) return;
    setImageActionError(null);
    const ok = await performImageAction(programId);
    if (ok) {
      router.push('/institute/programs');
      router.refresh();
    }
  };

  const onDelete = async () => {
    if (!program) return;
    setIsDeleting(true);
    try {
      await deleteInstituteProgram(program.id);
      router.push('/institute/programs');
      router.refresh();
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        router.replace('/institute/login');
        return;
      }
      setSubmitError(getErrorMessage(error, 'Unable to delete this program. Please try again.'));
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const showReviewNotice = program?.status === 'approved' || program?.status === 'rejected';
  const canDelete = program?.status === 'pending' || program?.status === 'rejected';

  return (
    <Card>
      <h1 className="font-heading text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
        {program ? 'Edit Program' : 'Create Program'}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {program
          ? 'Update your program details. Changes to approved or rejected programs go back for review.'
          : 'Submit a new program for admin review.'}
      </p>

      {showReviewNotice ? (
        <Alert className="mt-5" variant="warn" title="Review required after changes">
          Editing an approved or rejected program (including its image) sends it back for review.
        </Alert>
      ) : null}

      {optionsError ? (
        <Alert className="mt-5" variant="danger" title="Unable to load form options">
          {optionsError}
        </Alert>
      ) : null}

      {hasNoOptions ? (
        <Alert className="mt-5" variant="warn" title="Program options unavailable">
          No categories available yet. Please contact the RE-DEFINE team.
        </Alert>
      ) : null}

      {submitError ? (
        <Alert className="mt-5" variant="danger" title="Could not save program">
          {submitError}
        </Alert>
      ) : null}

      {imageActionError ? (
        <Alert className="mt-5" variant="danger" title="Program saved, but image action failed">
          <p>{imageActionError}</p>
          {hasPendingImageAction ? (
            <div className="mt-3">
              <Button type="button" size="sm" variant="outline" onClick={() => void retryImageAction()} disabled={busy}>
                {isImageUploading ? 'Uploading image…' : 'Retry image action'}
              </Button>
            </div>
          ) : null}
        </Alert>
      ) : null}

      <form noValidate className="mt-6 space-y-5" onSubmit={onSubmit}>
        <Input
          id="institute-program-title"
          label="Program Name"
          required
          maxLength={150}
          autoComplete="off"
          error={errors.title?.message}
          disabled={busy}
          {...register('title')}
        />

        <Select
          id="institute-program-category"
          label="Category"
          required
          disabled={busy || optionsLoading || !!optionsError}
          error={errors.categoryId?.message ?? missingCategory ?? undefined}
          {...register('categoryId')}
        >
          <option value="">{optionsLoading ? 'Loading categories…' : 'Select a category'}</option>
          {categoryOptions.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>

        <Textarea
          id="institute-program-description"
          label="Description"
          required
          rows={5}
          maxLength={2000}
          error={errors.description?.message}
          disabled={busy}
          {...register('description')}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="institute-program-date"
            type="date"
            label="Date"
            required
            error={errors.startDate?.message}
            disabled={busy}
            {...register('startDate')}
          />
          <Input
            id="institute-program-time"
            type="time"
            label="Time"
            required
            error={errors.startTime?.message}
            disabled={busy}
            {...register('startTime')}
          />
        </div>

        <Select
          id="institute-program-location"
          label="Location"
          required
          disabled={busy || optionsLoading || !!optionsError}
          error={errors.locationId?.message ?? missingLocation ?? undefined}
          {...register('locationId')}
        >
          <option value="">{optionsLoading ? 'Loading locations…' : 'Select a location'}</option>
          {locationOptions.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </Select>

        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            id="institute-program-seats"
            type="number"
            label="Total Seats"
            required
            min={1}
            max={10000}
            step={1}
            inputMode="numeric"
            error={errors.totalSeats?.message}
            disabled={busy}
            {...register('totalSeats')}
          />
          <Input
            id="institute-program-days"
            type="number"
            label="Total Days"
            required
            min={1}
            max={365}
            step={1}
            inputMode="numeric"
            error={errors.totalDays?.message}
            disabled={busy}
            {...register('totalDays')}
          />
          <Input
            id="institute-program-price"
            type="number"
            label="Price (PKR)"
            required
            min={0}
            max={10000000}
            step="any"
            inputMode="decimal"
            error={errors.price?.message}
            disabled={busy}
            {...register('price')}
          />
        </div>

        <ProgramImageField
          currentImageUrl={currentImageUrl}
          value={image}
          onChange={setImage}
          disabled={busy}
        />

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy || optionsLoading || !!optionsError || hasNoOptions}>
            {isImageUploading ? 'Uploading image…' : isSubmitting ? 'Saving…' : program ? 'Save Changes' : 'Create Program'}
          </Button>
          <Link className={buttonStyles({ variant: 'outline' })} href="/institute/programs">
            Cancel
          </Link>
          {canDelete ? (
            <Button
              type="button"
              variant="outline"
              className="ml-auto border-danger/30 text-danger hover:bg-danger/10 hover:text-danger"
              disabled={busy}
              onClick={() => setIsDeleteOpen(true)}
            >
              Delete Program
            </Button>
          ) : null}
        </div>
      </form>

      <ConfirmDialog
        open={isDeleteOpen}
        title="Delete program?"
        description="This permanently removes the program from your account. This cannot be undone."
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={() => void onDelete()}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </Card>
  );
}
