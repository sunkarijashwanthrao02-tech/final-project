import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, ProgressBar, Stat } from '@/components/ui/surface';
import { Modal } from '@/components/ui/modal';
import { TextInput } from '@/components/ui/form';

describe('Button', () => {
  it('renders a real button and forwards clicks', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save profile</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('respects the disabled state', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Disabled' }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('ProgressBar', () => {
  it('exposes an accessible progressbar with clamped values', () => {
    render(<ProgressBar value={140} label="Roadmap progress" />);
    const bar = screen.getByRole('progressbar', { name: 'Roadmap progress' });
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps negative values to zero', () => {
    render(<ProgressBar value={-20} label="Negative" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });
});

describe('Badge and Stat', () => {
  it('renders text content with an optional decorative icon', () => {
    render(
      <Badge tone="violet" icon={Target}>
        Job-ready track
      </Badge>,
    );
    expect(screen.getByText('Job-ready track')).toBeInTheDocument();
  });

  it('renders a labelled statistic', () => {
    render(<Stat label="Readiness" value={42} hint="Building foundations" icon={Target} />);
    expect(screen.getByText('Readiness')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('renders the call to action', () => {
    render(
      <EmptyState
        icon={Target}
        title="No projects yet"
        description="Start small."
        action={<Button>Add project</Button>}
      />,
    );
    expect(screen.getByText('No projects yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add project' })).toBeInTheDocument();
  });
});

describe('TextInput', () => {
  it('wires label, hint and error messages with aria attributes', () => {
    render(
      <TextInput
        id="email"
        label="Email"
        hint="We never share it."
        error="Enter a valid email"
        value=""
        onChange={() => undefined}
      />,
    );
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'email-error');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email');
  });
});

describe('Modal', () => {
  it('renders an accessible dialog with title and close control', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Confirm reset" description="This cannot be undone.">
        <p>Body content</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Confirm reset');
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <Modal
        open
        onClose={() => undefined}
        title="Accessible dialog"
        description="Focus and labels are wired."
      >
        <p>Body content</p>
      </Modal>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
