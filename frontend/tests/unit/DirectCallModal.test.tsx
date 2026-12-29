import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { DirectCallSession, DirectCallStatus } from '@domain/entities/DirectCallSession';
import { DirectCallModal } from '@presentation/features/workspace/components/DirectCallModal';
import { renderWithProviders } from './support/renderWithProviders';

function session(status: DirectCallStatus): DirectCallSession {
  return {
    id: 'call-1',
    peerId: 'elif-kaya',
    peerName: 'Elif Kaya',
    direction: 'outgoing',
    status,
    startedAt: 0,
  };
}

function renderCall(status: DirectCallStatus | null, elapsedSeconds = 0) {
  const handlers = {
    onToggleMic: vi.fn(),
    onToggleCamera: vi.fn(),
    onSimulateAnswer: vi.fn(),
    onEndCall: vi.fn(),
  };
  renderWithProviders(
    <DirectCallModal
      session={status ? session(status) : null}
      isMicOn
      isCameraOn={false}
      elapsedSeconds={elapsedSeconds}
      {...handlers}
    />,
  );
  return { user: userEvent.setup(), ...handlers };
}

describe('DirectCallModal', () => {
  it('renders nothing without an active call', () => {
    renderCall(null);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the ringing state and lets the caller cancel', async () => {
    const { user, onEndCall, onSimulateAnswer } = renderCall('ringing-outgoing');

    expect(screen.getByRole('status')).toHaveTextContent('Elif Kaya aranıyor...');
    await user.click(screen.getByRole('button', { name: 'Bağlantıyı Simüle Et' }));
    expect(onSimulateAnswer).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Çağrıyı İptal Et' }));
    expect(onEndCall).toHaveBeenCalledTimes(1);
  });

  it('shows the call duration and media toggles once connected', async () => {
    const { user, onToggleMic } = renderCall('connected', 75);

    expect(screen.getByRole('status')).toHaveTextContent('Bağlandı · 01:15');
    await user.click(screen.getByRole('button', { name: 'Mikrofon' }));
    expect(onToggleMic).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Çağrıyı Sonlandır' })).toBeInTheDocument();
  });

  it('ends the call with the Escape key', async () => {
    const { user, onEndCall } = renderCall('connected', 10);
    await user.keyboard('{Escape}');
    expect(onEndCall).toHaveBeenCalledTimes(1);
  });
});
