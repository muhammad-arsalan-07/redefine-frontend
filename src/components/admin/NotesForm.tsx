'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';

interface NotesFormProps {
  initialNotes?: string;
  isSaving: boolean;
  onSave: (notes: string) => void;
}

export function NotesForm({ initialNotes = '', isSaving, onSave }: NotesFormProps) {
  const [notes, setNotes] = useState(initialNotes);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(notes);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="admin-notes" className="block text-sm font-semibold text-navy-900">
        Admin notes
      </label>
      <textarea
        id="admin-notes"
        value={notes}
        maxLength={2000}
        rows={5}
        onChange={(event) => setNotes(event.target.value)}
        className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink shadow-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/25"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-muted">{notes.length}/2000 characters</span>
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? 'Saving notes…' : 'Save notes'}
        </Button>
      </div>
    </form>
  );
}
