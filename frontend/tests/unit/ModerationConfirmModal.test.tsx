import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ModerationConfirmModal,
  type PendingModerationConfirmation,
} from '@presentation/features/moderation/components/ModerationConfirmModal';
import { renderWithProviders } from './support/renderWithProviders';

function renderModal(pending: PendingModerationConfirmation | null) {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  renderWithProviders(
    <ModerationConfirmModal pending={pending} onCancel={onCancel} onConfirm={onConfirm} />,
  );
  return { user: userEvent.setup(), onCancel, onConfirm };
}

describe('ModerationConfirmModal', () => {
  it('renders nothing when there is no pending action', () => {
    renderModal(null);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('announces the destructive remove action as an alert dialog and confirms', async () => {
    const { user, onConfirm } = renderModal({ kind: 'remove', participantName: 'Elif Kaya' });

    // A destructive action is exposed as `alertdialog`, named by its title (WAI-ARIA).
    expect(
      screen.getByRole('alertdialog', { name: 'Katılımcıyı odadan çıkar?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Elif Kaya bu odadan çıkarılacak.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Odadan Çıkar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('cancels the lock confirmation with the cancel button', async () => {
    const { user, onCancel, onConfirm } = renderModal({ kind: 'lock' });
    expect(screen.getByText('Odayı kilitle?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Vazgeç' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('closes with the Escape key', async () => {
    const { user, onCancel } = renderModal({ kind: 'lock' });
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
