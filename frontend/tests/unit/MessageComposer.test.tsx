import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MAX_CHAT_MESSAGE_LENGTH } from '@domain/utils/validateChatMessage';
import { MessageComposer } from '@presentation/features/chat/components/MessageComposer';
import type { ChatAction } from '@presentation/features/chat/hooks/useRoomChat';
import { renderWithProviders } from './support/renderWithProviders';

function renderComposer(
  onSend: ChatAction = vi.fn(() => null),
  onPin: ChatAction = vi.fn(() => null),
) {
  renderWithProviders(<MessageComposer onSend={onSend} onPin={onPin} />);
  return {
    user: userEvent.setup(),
    input: screen.getByRole('textbox', { name: 'Mesaj' }),
    sendButton: screen.getByRole('button', { name: 'Mesajı gönder' }),
    pinButton: screen.getByRole('button', { name: 'Taslağı not olarak sabitle' }),
    onSend,
    onPin,
  };
}

describe('MessageComposer', () => {
  it('disables both actions while the draft is blank', async () => {
    const { user, input, sendButton, pinButton } = renderComposer();
    expect(sendButton).toBeDisabled();
    expect(pinButton).toBeDisabled();

    await user.type(input, '   ');
    expect(sendButton).toBeDisabled();
  });

  it('sends the draft with Enter and clears the input', async () => {
    const { user, input, onSend } = renderComposer();
    await user.type(input, 'Merhaba ekip{Enter}');

    expect(onSend).toHaveBeenCalledWith('Merhaba ekip');
    expect(input).toHaveValue('');
  });

  it('pins the draft instead of sending it', async () => {
    const { user, input, pinButton, onSend, onPin } = renderComposer();
    await user.type(input, 'Demo cuma 14:00');
    await user.click(pinButton);

    expect(onPin).toHaveBeenCalledWith('Demo cuma 14:00');
    expect(onSend).not.toHaveBeenCalled();
    expect(input).toHaveValue('');
  });

  it('keeps the draft and shows the length error when the message is too long', async () => {
    const tooLong = 'a'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1);
    const { user, input, sendButton } = renderComposer(vi.fn(() => 'messageTooLong' as const));
    await user.click(input);
    await user.paste(tooLong);
    await user.click(sendButton);

    expect(input).toHaveValue(tooLong);
    expect(
      screen.getByText(`Mesaj en fazla ${MAX_CHAT_MESSAGE_LENGTH} karakter olabilir.`),
    ).toBeInTheDocument();
  });
});
