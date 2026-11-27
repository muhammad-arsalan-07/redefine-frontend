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
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
} from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import type { AdminCategory } from '@/types/admin';
import { ConfirmDialog } from './ConfirmDialog';
import { DataTable, type DataTableColumn } from './DataTable';

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading categories" className="space-y-3">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

function CategoryFormDialog({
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
            maxLength={60}
            required
            autoFocus
          />
          {errorMessage ? (
            <Alert variant="danger" title="Unable to save category">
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

export function AdminCategoriesList() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR('admin-categories', listAdminCategories, {
    shouldRetryOnError: false,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);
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

  function openEdit(category: AdminCategory) {
    setEditing(category);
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
        await updateAdminCategory(editing.id, { name });
      } else {
        await createAdminCategory({ name });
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
      await deleteAdminCategory(deleting.id);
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

  const columns: DataTableColumn<AdminCategory>[] = [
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
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted">Manage program categories used across the portal.</p>
        </div>
        <Button type="button" size="sm" onClick={openCreate}>
          Add category
        </Button>
      </header>

      {deleteError ? (
        <Alert variant="danger" title="Unable to delete category">
          {deleteError}
        </Alert>
      ) : null}

      {error ? (
        <Alert variant="danger" title="Unable to load categories">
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
              <h2 className="font-heading text-lg font-bold text-navy-900">No categories yet</h2>
              <p className="mt-2 text-sm text-muted">Add a category to make it available for programs.</p>
            </div>
          ) : (
            <DataTable
              caption="Admin categories"
              columns={columns}
              rows={data}
              getRowKey={(row) => row.id}
            />
          )}
        </Card>
      ) : null}

      <CategoryFormDialog
        key={formKey}
        open={formOpen}
        title={editing ? 'Rename category' : 'Add category'}
        confirmLabel={editing ? 'Save changes' : 'Create category'}
        initialName={editing?.name ?? ''}
        isSubmitting={isSubmitting}
        errorMessage={formError}
        onCancel={closeForm}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete category"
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
