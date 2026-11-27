'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import {
  deleteAdminProgram,
  publishAdminProgram,
  reviewAdminProgram,
} from '@/lib/api/admin';
import { getErrorMessage, isApiError } from '@/lib/api/errors';
import type { AdminProgram } from '@/types/admin';
import { ConfirmDialog } from './ConfirmDialog';

type Feedback = { kind: 'success' | 'error'; text: string };

export interface AdminProgramActionsProps {
  program: AdminProgram;
  onUpdated: (program: AdminProgram) => void;
}

/**
 * Server-authoritative workflow controls. Buttons mirror the Phase 10 rules:
 * only pending institute programs can be reviewed, only approved programs can
 * be published, and deletion always needs an explicit confirmation.
 */
export function AdminProgramActions({ program, onUpdated }: AdminProgramActionsProps) {
  const router = useRouter();
  const [reviewNote, setReviewNote] = useState(program.reviewNote ?? '');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canReview = program.source === 'institute' && program.status === 'pending';
  const canPublish = program.status === 'approved';
  const isBusy = isSaving || isDeleting;

  const showError = (error: unknown, fallback: string) => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
      return;
    }
    setFeedback({ kind: 'error', text: getErrorMessage(error, fallback) });
  };

  const runUpdate = async (
    action: () => Promise<AdminProgram>,
    successText: string,
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await action();
      onUpdated(updated);
      setFeedback({ kind: 'success', text: successText });
    } catch (error) {
      showError(error, 'Unable to update this program. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const onReview = (status: 'approved' | 'rejected') => {
    if (!canReview || isBusy) return;
    const trimmedNote = reviewNote.trim();
    void runUpdate(
      () =>
        reviewAdminProgram(program.id, {
          status,
          ...(trimmedNote ? { reviewNote: trimmedNote } : {}),
        }),
      status === 'approved' ? 'Program approved.' : 'Program rejected.',
    );
  };

  const onPublishChange = () => {
    if (!canPublish || isBusy) return;
    const isPublished = !program.isPublished;
    void runUpdate(
      () => publishAdminProgram(program.id, { isPublished }),
      isPublished ? 'Program published.' : 'Program unpublished.',
    );
  };

  const onDelete = async () => {
    setIsDeleting(true);
    setFeedback(null);
    try {
      await deleteAdminProgram(program.id);
      router.push('/admin/programs');
      router.refresh();
    } catch (error) {
      showError(error, 'Unable to delete this program. Please try again.');
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <Alert
          variant={feedback.kind === 'success' ? 'success' : 'danger'}
          title={feedback.kind === 'success' ? 'Saved' : 'Update failed'}
        >
          {feedback.text}
        </Alert>
      ) : null}

      <Card className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-navy-900">Review</h2>
          <p className="mt-1 text-sm text-muted">
            {canReview
              ? 'Approve or reject this institute submission.'
              : 'Only pending institute-created programs can be reviewed.'}
          </p>
        </div>
        <Textarea
          id="admin-program-review-note"
          label="Review note (optional)"
          value={reviewNote}
          maxLength={1000}
          rows={3}
          disabled={!canReview || isBusy}
          onChange={(event) => setReviewNote(event.target.value)}
          hint="Plain text only, up to 1000 characters."
        />
        <div className="flex flex-wrap gap-3">
          <Button type="button" disabled={!canReview || isBusy} onClick={() => onReview('approved')}>
            Approve
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!canReview || isBusy}
            onClick={() => onReview('rejected')}
          >
            Reject
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-navy-900">Publication</h2>
          <p className="mt-1 text-sm text-muted">
            {canPublish
              ? 'Published programs are visible in the public catalogue.'
              : 'Only approved programs can be published or unpublished.'}
          </p>
        </div>
        <Button type="button" variant="secondary" disabled={!canPublish || isBusy} onClick={onPublishChange}>
          {program.isPublished ? 'Unpublish' : 'Publish'}
        </Button>
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-navy-900">Delete program</h2>
          <p className="mt-1 text-sm text-muted">
            This permanently removes the program from the catalogue.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={() => setIsDeleteOpen(true)}
        >
          Delete Program
        </Button>
      </Card>

      <ConfirmDialog
        open={isDeleteOpen}
        title="Delete program?"
        description={`Delete “${program.title}”? This cannot be undone.`}
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={() => void onDelete()}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
}
