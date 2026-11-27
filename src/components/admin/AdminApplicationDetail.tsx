'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import useSWR, { useSWRConfig } from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import {
  getContactMessage,
  getInstituteApplication,
  getTrainerApplication,
  issueInstituteTemporaryPassword,
  setInstituteAccountActive,
  updateContactMessage,
  updateInstituteApplication,
  updateTrainerApplication,
} from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import type {
  AdminActor,
  ApplicationStatus,
  ContactMessageDetail,
  ContactMessageStatus,
  InstituteApplicationDetail,
  TrainerApplicationDetail,
  UpdateApplicationPayload,
  UpdateInstituteApplicationPayload,
} from '@/types/admin';
import type { AdminResource } from '@/lib/admin-list-state';
import { ConfirmDialog } from './ConfirmDialog';
import { DetailField } from './DetailField';
import { NotesForm } from './NotesForm';
import { RegistrationTypeBadge } from './RegistrationTypeBadge';
import { StatusBadge } from './StatusBadge';
import { StatusSelect } from './StatusSelect';

type DetailRecord =
  | TrainerApplicationDetail
  | InstituteApplicationDetail
  | ContactMessageDetail;

function getDetail(resource: AdminResource, id: string): Promise<DetailRecord> {
  switch (resource) {
    case 'trainers':
      return getTrainerApplication(id);
    case 'business':
      return getInstituteApplication(id);
    case 'messages':
      return getContactMessage(id);
  }
}

function formatDateTime(value?: string): string {
  if (!value) return '—';
  return formatDate(value, { dateStyle: 'medium', timeStyle: 'short' });
}

function actorName(actor?: AdminActor): string {
  return actor ? `${actor.name} (${actor.id})` : '—';
}

function isHttpProfileUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isMessageDetail(record: DetailRecord): record is ContactMessageDetail {
  return 'subject' in record;
}

function isTrainerDetail(record: DetailRecord): record is TrainerApplicationDetail {
  return 'registrationType' in record;
}

function isInstituteDetail(record: DetailRecord): record is InstituteApplicationDetail {
  return 'companyName' in record;
}

function DetailLoading() {
  return (
    <div role="status" aria-label="Loading submission details" className="space-y-5">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function MessageStatusEditor({
  status,
  isSaving,
  onSave,
}: {
  status: ContactMessageStatus;
  isSaving: boolean;
  onSave: (status: ContactMessageStatus) => void;
}) {
  const [selectedStatus, setSelectedStatus] = useState(status);

  return (
    <Card className="space-y-4">
      <StatusSelect
        kind="message"
        value={selectedStatus}
        disabled={isSaving}
        onChange={(nextStatus) => setSelectedStatus(nextStatus as ContactMessageStatus)}
      />
      <Button
        type="button"
        disabled={isSaving || selectedStatus === status}
        onClick={() => onSave(selectedStatus)}
      >
        {isSaving
          ? 'Updating…'
          : selectedStatus === 'handled'
            ? 'Mark as handled'
            : 'Reopen message'}
      </Button>
    </Card>
  );
}

function InstituteReviewEditor({
  status,
  reviewNote,
  isSaving,
  onReview,
}: {
  status: ApplicationStatus;
  reviewNote?: string;
  isSaving: boolean;
  onReview: (status: ApplicationStatus, note: string) => void;
}) {
  const [note, setNote] = useState(reviewNote ?? '');

  return (
    <Card className="space-y-4">
      <h2 className="font-heading text-lg font-bold text-navy-900">Application status</h2>
      <StatusSelect
        value={status}
        disabled={isSaving}
        onChange={(nextStatus) => onReview(nextStatus as ApplicationStatus, note)}
      />
      <Textarea
        id="institute-review-note"
        label="Review note (optional)"
        value={note}
        maxLength={1000}
        rows={3}
        disabled={isSaving}
        onChange={(event) => setNote(event.target.value)}
        hint="Plain text only, up to 1000 characters."
      />
      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={isSaving} onClick={() => onReview('approved', note)}>
          Approve
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={() => onReview('rejected', note)}
        >
          Reject
        </Button>
      </div>
    </Card>
  );
}

function InstituteAccountPanel({
  isActive,
  isSaving,
  temporaryPassword,
  onRequestSuspend,
  onRequestReactivate,
  onRequestTemporaryPassword,
  onCopyTemporaryPassword,
  onCloseTemporaryPassword,
}: {
  isActive: boolean;
  isSaving: boolean;
  temporaryPassword: string | null;
  onRequestSuspend: () => void;
  onRequestReactivate: () => void;
  onRequestTemporaryPassword: () => void;
  onCopyTemporaryPassword: () => void;
  onCloseTemporaryPassword: () => void;
}) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-bold text-navy-900">Institute account</h2>
        <Badge variant={isActive ? 'success' : 'danger'}>
          {isActive ? 'Active' : 'Suspended'}
        </Badge>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isSaving}
          onClick={isActive ? onRequestSuspend : onRequestReactivate}
        >
          {isActive ? 'Suspend' : 'Reactivate'}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={onRequestTemporaryPassword}
        >
          Generate temporary password
        </Button>
      </div>
      {temporaryPassword ? (
        <section
          aria-label="Temporary password"
          className="space-y-3 rounded-xl border border-warn/30 bg-warn/5 p-4"
        >
          <Alert variant="warn" title="Shown only once">
            Copy this password now. It will not be shown again.
          </Alert>
          <code className="block break-all rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-navy-900">
            {temporaryPassword}
          </code>
          <div className="flex flex-wrap gap-3">
            <Button type="button" size="sm" onClick={onCopyTemporaryPassword}>
              Copy
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onCloseTemporaryPassword}>
              Close
            </Button>
          </div>
        </section>
      ) : null}
    </Card>
  );
}

export function AdminApplicationDetail({
  resource,
  id,
}: {
  resource: AdminResource;
  id?: string;
}) {
  const params = useParams<{ id: string }>();
  const routeId = id ?? params.id;
  const router = useRouter();
  const { mutate: mutateCache } = useSWRConfig();
  const { data, error, isLoading, mutate } = useSWR(
    routeId ? ['admin-detail', resource, routeId] : null,
    () => getDetail(resource, routeId),
    { shouldRetryOnError: false },
  );
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [accountAction, setAccountAction] = useState<'suspend' | 'reactivate' | null>(null);
  const [isPasswordConfirmOpen, setPasswordConfirmOpen] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
    }
  }, [error, router]);

  if (isApiError(error) && error.status === 401) return null;

  const updateApplication = async (payload: UpdateApplicationPayload) => {
    if (!routeId || resource === 'messages') return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated =
        resource === 'trainers'
          ? await updateTrainerApplication(routeId, payload)
          : await updateInstituteApplication(routeId, payload);
      await mutate(updated);
      await mutateCache(
        (key) =>
          Array.isArray(key) && key[0] === 'admin-list' && key[1] === resource,
      );
      setFeedback({ kind: 'success', text: 'Application updated successfully.' });
    } catch (updateError) {
      if (isApiError(updateError) && updateError.status === 401) {
        router.replace('/admin/login');
      } else {
        setFeedback({
          kind: 'error',
          text: isApiError(updateError)
            ? updateError.message
            : 'Unable to save changes. Please try again.',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const updateInstituteReview = (status: ApplicationStatus, note: string) => {
    const payload: UpdateInstituteApplicationPayload = { status };
    const trimmedNote = note.trim();
    if (trimmedNote) payload.reviewNote = trimmedNote;
    void updateApplication(payload);
  };

  const confirmAccountAction = async () => {
    if (!routeId || !accountAction) return;
    const isActive = accountAction === 'reactivate';
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await setInstituteAccountActive(routeId, { isActive });
      await mutate(updated);
      await mutateCache(
        (key) =>
          Array.isArray(key) && key[0] === 'admin-list' && key[1] === resource,
      );
      setFeedback({
        kind: 'success',
        text: isActive ? 'Institute account reactivated.' : 'Institute account suspended.',
      });
    } catch (actionError) {
      if (isApiError(actionError) && actionError.status === 401) {
        router.replace('/admin/login');
      } else {
        setFeedback({
          kind: 'error',
          text: isApiError(actionError)
            ? actionError.message
            : 'Unable to update the account. Please try again.',
        });
      }
    } finally {
      setIsSaving(false);
      setAccountAction(null);
    }
  };

  const confirmTemporaryPassword = async () => {
    if (!routeId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const result = await issueInstituteTemporaryPassword(routeId);
      setTemporaryPassword(result.temporaryPassword);
      // Re-read the detail through SWR; the plaintext is never put in its cache.
      await mutate();
      await mutateCache(
        (key) =>
          Array.isArray(key) && key[0] === 'admin-list' && key[1] === resource,
      );
      setFeedback({ kind: 'success', text: 'Temporary password generated.' });
    } catch (actionError) {
      if (isApiError(actionError) && actionError.status === 401) {
        router.replace('/admin/login');
      } else {
        setFeedback({
          kind: 'error',
          text: isApiError(actionError)
            ? actionError.message
            : 'Unable to generate a temporary password. Please try again.',
        });
      }
    } finally {
      setIsSaving(false);
      setPasswordConfirmOpen(false);
    }
  };

  const copyTemporaryPassword = async () => {
    if (!temporaryPassword) return;
    const clipboard = navigator.clipboard;
    if (typeof clipboard?.writeText !== 'function') {
      setFeedback({
        kind: 'error',
        text: 'Copy is unavailable. Select the password and copy it manually.',
      });
      return;
    }
    try {
      await clipboard.writeText(temporaryPassword);
      setFeedback({ kind: 'success', text: 'Temporary password copied.' });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Copy failed. Select the password and copy it manually.',
      });
    }
  };

  const updateMessageStatus = async (status: ContactMessageStatus) => {
    if (!routeId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const updated = await updateContactMessage(routeId, { status });
      await mutate(updated);
      await mutateCache(
        (key) =>
          Array.isArray(key) && key[0] === 'admin-list' && key[1] === resource,
      );
      setFeedback({
        kind: 'success',
        text: status === 'handled' ? 'Message marked as handled.' : 'Message reopened.',
      });
    } catch (updateError) {
      if (isApiError(updateError) && updateError.status === 401) {
        router.replace('/admin/login');
      } else {
        setFeedback({
          kind: 'error',
          text: isApiError(updateError)
            ? updateError.message
            : 'Unable to update the message. Please try again.',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !data) return <DetailLoading />;

  if (error || !data) {
    return (
      <Alert variant="danger" title="Unable to load submission">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            {isApiError(error) ? error.message : 'This submission could not be loaded.'}
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      </Alert>
    );
  }

  const isMessage = isMessageDetail(data);
  const isTrainer = !isMessage && isTrainerDetail(data);
  const isInstitute = !isMessage && isInstituteDetail(data);
  const heading = isMessage
    ? data.name
    : isTrainerDetail(data)
      ? data.displayName
      : data.companyName;
  const subtitle = isMessage
    ? data.subject
    : isTrainerDetail(data)
      ? data.email
      : data.email;
  const application = !isMessage ? data : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href={`/admin/${resource}`}
        className="inline-flex min-h-11 items-center text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        ← Back to {resource === 'trainers' ? 'trainer applications' : resource === 'business' ? 'Institute Applications' : 'contact messages'}
      </Link>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="whitespace-pre-wrap break-words font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1 break-all whitespace-pre-wrap text-sm text-muted">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isTrainer ? <RegistrationTypeBadge type={data.registrationType} /> : null}
          <StatusBadge status={data.status} />
        </div>
      </header>

      {feedback ? (
        <Alert variant={feedback.kind === 'success' ? 'success' : 'danger'} title={feedback.kind === 'success' ? 'Saved' : 'Update failed'}>
          {feedback.text}
        </Alert>
      ) : null}

      {isInstitute && !data.hasPassword ? (
        <Alert variant="warn" title="No password">
          No password is stored for this institute. Generate a temporary password if one is needed.
        </Alert>
      ) : null}

      <Card>
        <h2 className="font-heading text-lg font-bold text-navy-900">Submission details</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {isMessage ? (
            <>
              <DetailField label="Name" value={data.name} />
              <DetailField label="Email" value={data.email} />
              <DetailField label="Phone" value={data.phone} />
              <DetailField label="Subject" value={data.subject} />
              <DetailField label="Message" value={data.message} multiline className="sm:col-span-2" />
              <DetailField label="Consent accepted" value={data.consentAccepted ? 'Yes' : 'No'} />
              <DetailField label="Status" value={data.status} />
              <DetailField label="Received" value={formatDateTime(data.createdAt)} />
              <DetailField label="Last updated" value={formatDateTime(data.updatedAt)} />
              <DetailField label="Handled at" value={formatDateTime(data.handledAt)} />
              <DetailField label="Handled by" value={actorName(data.handledBy)} />
            </>
          ) : isTrainerDetail(data) ? (
            <>
              {data.registrationType === 'institute' ? (
                <DetailField label="Company / Institute name" value={data.organizationName} />
              ) : (
                <DetailField label="Full name" value={data.fullName} />
              )}
              <DetailField label="Email" value={data.email} />
              <DetailField label="Phone" value={data.phone} />
              <DetailField label="City / Base location" value={data.city} />

              {data.registrationType === 'individual' ? (
                <>
                  <DetailField label="Professional title" value={data.professionalTitle} />
                  <DetailField label="Primary specialization" value={data.expertise} />
                  <DetailField label="Years of experience" value={data.yearsOfExperience} />
                  <DetailField
                    label="Key skills"
                    className="sm:col-span-2"
                    value={
                      data.keySkills?.length ? (
                        <ul className="flex flex-wrap gap-2">
                          {data.keySkills.map((skill) => (
                            <li key={skill}>
                              <Badge variant="neutral" className="normal-case">
                                {skill}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        '—'
                      )
                    }
                  />
                  <DetailField
                    label="Professional bio"
                    value={data.introduction}
                    multiline
                    className="sm:col-span-2"
                  />
                  {data.qualifications ? (
                    <DetailField
                      label="Qualifications (legacy)"
                      value={data.qualifications}
                      multiline
                    />
                  ) : null}
                  {data.profileUrl ? (
                    <DetailField
                      label="Profile URL (legacy)"
                      value={
                        <span className="break-all">
                          {data.profileUrl}
                          {isHttpProfileUrl(data.profileUrl) ? (
                            <>
                              {' '}
                              <a
                                href={data.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="font-medium text-indigo-600 hover:underline"
                              >
                                Open profile
                              </a>
                            </>
                          ) : null}
                        </span>
                      }
                    />
                  ) : null}
                </>
              ) : (
                <>
                  <DetailField label="Industry focus" value={data.industryFocus} />
                  <DetailField label="Organization size" value={data.organizationSize} />
                  <DetailField
                    label="Registration / SECP / NTN"
                    value={data.registrationNumber}
                  />
                  <DetailField
                    label="Company overview & mission"
                    value={data.introduction}
                    multiline
                    className="sm:col-span-2"
                  />
                </>
              )}

              <DetailField label="Consent accepted" value={data.consentAccepted ? 'Yes' : 'No'} />
              <DetailField label="Status" value={data.status} />
              <DetailField label="Submitted" value={formatDateTime(data.createdAt)} />
              <DetailField label="Last updated" value={formatDateTime(data.updatedAt)} />
              <DetailField label="Status updated at" value={formatDateTime(data.statusUpdatedAt)} />
              <DetailField label="Status updated by" value={actorName(data.statusUpdatedBy)} />
            </>
          ) : (
            <>
              <DetailField label="Registration type" value="Institute" />
              <DetailField label="Institute name" value={data.companyName} />
              <DetailField label="Contact person" value={data.contactPersonName} />
              <DetailField label="Email" value={data.email} />
              <DetailField label="Phone" value={data.phone} />
              <DetailField label="Industry" value={data.industry} />
              <DetailField label="Requirements" value={data.requirements} multiline className="sm:col-span-2" />
              <DetailField label="Additional message" value={data.message} multiline className="sm:col-span-2" />
              <DetailField label="Consent accepted" value={data.consentAccepted ? 'Yes' : 'No'} />
              <DetailField label="Status" value={data.status} />
              <DetailField label="Review note" value={data.reviewNote} multiline className="sm:col-span-2" />
              <DetailField label="Admin notes" value={data.adminNotes} multiline className="sm:col-span-2" />
              <DetailField label="Approved at" value={formatDateTime(data.approvedAt)} />
              <DetailField label="Account state" value={data.isActive ? 'Active' : 'Suspended'} />
              <DetailField label="Password set" value={data.hasPassword ? 'Yes' : 'No'} />
              <DetailField
                label="Must change password"
                value={data.mustChangePassword ? 'Yes' : 'No'}
              />
              <DetailField label="Submitted" value={formatDateTime(data.createdAt)} />
              <DetailField label="Last updated" value={formatDateTime(data.updatedAt)} />
              <DetailField label="Status updated at" value={formatDateTime(data.statusUpdatedAt)} />
              <DetailField label="Status updated by" value={actorName(data.statusUpdatedBy)} />
            </>
          )}
        </dl>
      </Card>

      {isInstitute && application ? (
        <>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <InstituteReviewEditor
              key={`${data.id}-${data.reviewNote ?? ''}`}
              status={data.status}
              reviewNote={data.reviewNote}
              isSaving={isSaving}
              onReview={updateInstituteReview}
            />
            <Card>
              <NotesForm
                key={`${data.id}-${data.updatedAt ?? ''}`}
                initialNotes={data.adminNotes}
                isSaving={isSaving}
                onSave={(adminNotes) => void updateApplication({ adminNotes })}
              />
            </Card>
          </div>
          <InstituteAccountPanel
            isActive={data.isActive}
            isSaving={isSaving}
            temporaryPassword={temporaryPassword}
            onRequestSuspend={() => {
              setTemporaryPassword(null);
              setAccountAction('suspend');
            }}
            onRequestReactivate={() => {
              setTemporaryPassword(null);
              setAccountAction('reactivate');
            }}
            onRequestTemporaryPassword={() => {
              setTemporaryPassword(null);
              setPasswordConfirmOpen(true);
            }}
            onCopyTemporaryPassword={() => void copyTemporaryPassword()}
            onCloseTemporaryPassword={() => setTemporaryPassword(null)}
          />
        </>
      ) : application ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <h2 className="mb-4 font-heading text-lg font-bold text-navy-900">Application status</h2>
            <StatusSelect
              value={application.status}
              disabled={isSaving}
              onChange={(status) => void updateApplication({ status: status as ApplicationStatus })}
            />
          </Card>
          <Card>
            <NotesForm
              key={`${application.id}-${application.updatedAt ?? ''}`}
              initialNotes={application.adminNotes}
              isSaving={isSaving}
              onSave={(adminNotes) => void updateApplication({ adminNotes })}
            />
          </Card>
        </div>
      ) : isMessage ? (
        <MessageStatusEditor
          key={`${data.id}-${data.status}`}
          status={data.status}
          isSaving={isSaving}
          onSave={(status) => void updateMessageStatus(status)}
        />
      ) : null}

      <ConfirmDialog
        open={accountAction !== null}
        title={accountAction === 'reactivate' ? 'Reactivate institute account?' : 'Suspend institute account?'}
        description={
          accountAction === 'reactivate'
            ? 'The account will be marked Active again.'
            : 'The account will be marked Suspended until you reactivate it.'
        }
        confirmLabel={accountAction === 'reactivate' ? 'Reactivate' : 'Suspend'}
        isConfirming={isSaving}
        onConfirm={() => void confirmAccountAction()}
        onCancel={() => setAccountAction(null)}
      />
      <ConfirmDialog
        open={isPasswordConfirmOpen}
        title="Generate temporary password?"
        description="This replaces the current password. The new password will be shown once and cannot be retrieved again."
        confirmLabel="Generate"
        isConfirming={isSaving}
        onConfirm={() => void confirmTemporaryPassword()}
        onCancel={() => setPasswordConfirmOpen(false)}
      />
    </div>
  );
}
