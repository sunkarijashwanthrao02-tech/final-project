import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import type { NewApplicationInput } from '@shared/engine/actions';
import type { ApplicationStage } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ApplicationFields, ApplicationStageNotes } from './application-form-fields';

const applicationSchema = z.object({
  role: z.string().trim().min(2, 'Add the role title').max(120),
  company: z.string().trim().min(2, 'Add the company or lab').max(120),
  link: z
    .string()
    .trim()
    .max(300)
    .refine((value) => value === '' || /^https:\/\//.test(value), 'Use a full https:// link'),
});

/** Modal for adding an application to the tracker. */
export function ApplicationForm({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: NewApplicationInput) => void;
}): React.JSX.Element {
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [link, setLink] = useState('');
  const [stage, setStage] = useState<ApplicationStage>('saved');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    const result = applicationSchema.safeParse({ role, company, link });
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    onSave({
      role: role.trim(),
      company: company.trim(),
      link: link.trim(),
      stage,
      notes: notes.trim().slice(0, 1000),
      skillIds: [],
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add an application"
      description="Track every role in one place so momentum is visible."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="application-form">
            Add to tracker
          </Button>
        </>
      }
    >
      <form id="application-form" className="space-y-4" onSubmit={submit} noValidate>
        <ApplicationFields
          role={role}
          company={company}
          link={link}
          errors={errors}
          onRoleChange={setRole}
          onCompanyChange={setCompany}
          onLinkChange={setLink}
        />
        <ApplicationStageNotes
          stage={stage}
          notes={notes}
          onStageChange={setStage}
          onNotesChange={setNotes}
        />
      </form>
    </Modal>
  );
}
