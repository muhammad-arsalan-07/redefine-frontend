'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  createAdminLocation,
  deleteAdminLocation,
  listAdminLocations,
  updateAdminLocation,
} from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import type { AdminLocation } from '@/types/admin';
import { ConfirmDialog } from './ConfirmDialog';
import { DataTable, type DataTableColumn } from './DataTable';

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading locations" className="space-y-3">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

function LocationFormDialog({
  open,
  title,
  confirmLabel,
  initialName,
  isSubmitting,
  errorMessage,
  onCancel,
  onSubmit,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  initialName: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/70 backdrop-blur-xs" aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl"
      >
        <h2 className="font-heading text-lg font-bold text-navy-900">{title}</h2>
        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(name);
          }}
        >
          <Input
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            required
            autoFocus
          />
          {errorMessage ? (
            <Alert variant="danger" title="Unable to save location">
              {errorMessage}
            </Alert>
          ) : null}
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={isSubmitting}>
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminLocationsList() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR('admin-locations', listAdminLocations, {
    shouldRetryOnError: false,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminLocation | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<AdminLocation | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
    }
  }, [error, router]);

  if (isApiError(error) && error.status === 401) return null;

  function openCreate() {
    setEditing(null);
    setFormError(null);
    setFormKey((value) => value + 1);
    setFormOpen(true);
  }

  function openEdit(location: AdminLocation) {
    setEditing(location);
    setFormError(null);
    setFormKey((value) => value + 1);
    setFormOpen(true);
  }

  function closeForm() {
    if (isSubmitting) return;
    setFormOpen(false);
    setEditing(null);
    setFormError(null);
  }

  async function handleSubmit(name: string) {
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        await updateAdminLocation(editing.id, { name });
      } else {
        await createAdminLocation({ name });
      }
      setFormOpen(false);
      setEditing(null);
      await mutate();
    } catch (submitError) {
      setFormError(isApiError(submitError) ? submitError.message : 'Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteAdminLocation(deleting.id);
      setDeleting(null);
      await mutate();
    } catch (deleteErr) {
      const message = isApiError(deleteErr) ? deleteErr.message : 'Please try again.';
      setDeleteError(message);
      setDeleting(null);
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: DataTableColumn<AdminLocation>[] = [
    { key: 'name', label: 'Name', render: (row) => <span className="font-semibold text-navy-900">{row.name}</span> },
    { key: 'programs', label: 'Programs', render: (row) => String(row.programCount) },
    { key: 'created', label: 'Created', render: (row) => formatDate(row.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => openEdit(row)}>
            Rename
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setDeleteError(null);
              setDeleting(row);
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Locations
          </h1>
          <p className="mt-1 text-sm text-muted">Manage program locations used across the portal.</p>
        </div>
        <Button type="button" size="sm" onClick={openCreate}>
          Add location
        </Button>
      </header>

      {deleteError ? (
        <Alert variant="danger" title="Unable to delete location">
          {deleteError}
        </Alert>
      ) : null}

      {error ? (
        <Alert variant="danger" title="Unable to load locations">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{isApiError(error) ? error.message : 'Please try again.'}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => void mutate()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : null}

      {isLoading && !data ? (
        <LoadingRows />
      ) : data ? (
        <Card className="overflow-hidden p-0">
          {data.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <h2 className="font-heading text-lg font-bold text-navy-900">No locations yet</h2>
              <p className="mt-2 text-sm text-muted">Add a location to make it available for programs.</p>
            </div>
          ) : (
            <DataTable
              caption="Admin locations"
              columns={columns}
              rows={data}
              getRowKey={(row) => row.id}
            />
          )}
        </Card>
      ) : null}

      <LocationFormDialog
        key={formKey}
        open={formOpen}
        title={editing ? 'Rename location' : 'Add location'}
        confirmLabel={editing ? 'Save changes' : 'Create location'}
        initialName={editing?.name ?? ''}
        isSubmitting={isSubmitting}
        errorMessage={formError}
        onCancel={closeForm}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete location"
        description={
          deleting
            ? `Delete "${deleting.name}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        isConfirming={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!isDeleting) setDeleting(null);
        }}
      />
    </div>
  );
}
