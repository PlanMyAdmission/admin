'use client';

import { useState, type FormEvent } from 'react';

import { leadPath } from '@/entities/lead';
import { apiFetch } from '@/shared/api/browser';
import { useWrite } from '@/shared/lib/use-write';
import { PanelButton } from '@/shared/ui/action/PanelButton';
import { Field } from '@/shared/ui/field/Field';
import { Textarea } from '@/shared/ui/field/Textarea';
import { BandFoot, BandForm } from '@/shared/ui/layout/Band';
import { FormError } from '@/shared/ui/form/FormError';

const MAX_NOTE = 4000;

export function LeadNoteForm({ leadId }: { leadId: string }) {
  const [note, setNote] = useState('');
  const { pending, error, run } = useWrite();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await run(
      () =>
        apiFetch(`/api/main${leadPath(leadId)}/notes`, {
          method: 'POST',
          body: JSON.stringify({ body: note.trim() }),
        }),
      'Could not save the note. Please retry.',
    );
    if (result.ok) setNote('');
  }

  return (
    <BandForm onSubmit={save}>
      <Field label="Add a note" htmlFor="lead-note">
        <Textarea
          id="lead-note"
          rows={3}
          maxLength={MAX_NOTE}
          placeholder="What did you talk about, and what happens next?"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Field>
      {error && <FormError message={error} />}
      <BandFoot>
        <PanelButton
          variant="primary"
          type="submit"
          disabled={!note.trim() || pending}
          pending={pending}
        >
          {pending ? 'Saving…' : 'Save note'}
        </PanelButton>
      </BandFoot>
    </BandForm>
  );
}
