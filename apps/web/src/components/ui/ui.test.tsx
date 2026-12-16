import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardTitle,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  LoadingState,
  Modal,
  Spinner,
} from './index';
import { initialsFor } from '../../lib/initials';

describe('Button', () => {
  it('handles clicks and defaults to type="button"', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('is busy and disabled while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('gives icon buttons an accessible name', () => {
    render(<IconButton label="Close" icon={<svg aria-hidden="true" />} />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });
});

describe('Input', () => {
  it('associates label, hint and error', async () => {
    const { container } = render(
      <Input label="Display name" hint="Shown to others" error="Too short" defaultValue="A" />,
    );
    const input = screen.getByLabelText('Display name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Too short Shown to others');
    await expectNoA11yViolations(container);
  });

  it('keeps a visually hidden label accessible', () => {
    render(<Input label="Search" hideLabel />);
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
  });
});

describe('Avatar', () => {
  it('derives initials', () => {
    expect(initialsFor('Ada Lovelace')).toBe('AL');
    expect(initialsFor('  cher ')).toBe('C');
    expect(initialsFor('')).toBe('?');
  });

  it('renders initials with an accessible name, including status', () => {
    render(<Avatar name="Ada Lovelace" status="online" />);
    expect(screen.getByRole('img', { name: 'Ada Lovelace (online)' })).toHaveTextContent('AL');
  });

  it('renders an image when a source is given', () => {
    render(<Avatar name="Ada" src="/ada.png" />);
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveAttribute('src', '/ada.png');
  });
});

describe('Modal', () => {
  function Harness({ onClose = () => {} }: { onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal
          open={open}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
          title="Roadmap"
          description="Planned work"
        >
          Body text
        </Modal>
      </>
    );
  }

  it('opens as a labelled dialog and closes from the close button', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog', { name: 'Roadmap' });
    expect(dialog).toHaveAccessibleDescription('Planned work');
    expect(dialog).toHaveTextContent('Body text');

    await userEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes when the backdrop is clicked', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('States', () => {
  it('EmptyState renders title, description and action', () => {
    render(
      <EmptyState
        title="Nothing here"
        description="Come back later"
        action={<Button>Go</Button>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument();
    expect(screen.getByText('Come back later')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });

  it('ErrorState is an alert with a working retry', async () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Boom" reference="req-1" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    expect(screen.getByText('Reference: req-1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('LoadingState and Spinner announce their status', () => {
    render(
      <>
        <LoadingState label="Loading rooms" />
        <Spinner label="Saving" />
      </>,
    );
    const statuses = screen.getAllByRole('status');
    expect(statuses[0]).toHaveTextContent('Loading rooms');
    expect(statuses[1]).toHaveTextContent('Saving');
  });

  it('Card and Badge render their content', () => {
    render(
      <Card as="section">
        <CardTitle>Title</CardTitle>
        <Badge tone="success">Live</Badge>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
  });
});
