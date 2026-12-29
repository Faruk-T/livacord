import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Participant } from '@domain/entities/Participant';
import { MAX_GRID_PARTICIPANTS } from '@domain/utils/gridLayout';
import { ParticipantGrid } from '@presentation/features/workspace/components/ParticipantGrid';
import { renderWithProviders } from './support/renderWithProviders';

function participant(index: number, overrides: Partial<Participant> = {}): Participant {
  return {
    id: `user-${index}`,
    displayName: `Katılımcı ${index}`,
    presence: 'online',
    isSpeaking: false,
    isMuted: false,
    isAdmin: false,
    hasVideo: false,
    ...overrides,
  };
}

const people = (count: number) =>
  Array.from({ length: count }, (_, index) => participant(index + 1));

describe('ParticipantGrid', () => {
  it('renders an accessible list with one item per participant', () => {
    renderWithProviders(<ParticipantGrid participants={people(4)} />);

    const grid = screen.getByRole('list', { name: 'Katılımcı ızgarası' });
    expect(within(grid).getAllByRole('listitem')).toHaveLength(4);
  });

  it(`shows at most ${MAX_GRID_PARTICIPANTS} cards and an overflow badge for the rest`, () => {
    renderWithProviders(<ParticipantGrid participants={people(MAX_GRID_PARTICIPANTS + 2)} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(MAX_GRID_PARTICIPANTS);
    expect(screen.getByText('+2 kişi daha')).toBeInTheDocument();
  });

  it('offers a 1-1 call for others but not for the local user', async () => {
    const onStartDirectCall = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <ParticipantGrid
        participants={people(2)}
        localUserId="user-1"
        onStartDirectCall={onStartDirectCall}
      />,
    );

    const callButton = (name: string) => ({ name: `${name} ile 1-1 çağrı başlat` });
    expect(screen.queryByRole('button', callButton('Katılımcı 1'))).toBeNull();
    await user.click(screen.getByRole('button', callButton('Katılımcı 2')));
    expect(onStartDirectCall).toHaveBeenCalledWith(expect.objectContaining({ id: 'user-2' }));
  });

  it('labels speaking, muted and camera-off states for screen readers', () => {
    renderWithProviders(
      <ParticipantGrid
        participants={[
          participant(1, { isSpeaking: true }),
          participant(2, { isMuted: true }),
        ]}
      />,
    );

    expect(screen.getByLabelText('Konuşuyor')).toBeInTheDocument();
    expect(screen.getByLabelText('Susturuldu')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Kamera kapalı')).toHaveLength(2);
  });
});
