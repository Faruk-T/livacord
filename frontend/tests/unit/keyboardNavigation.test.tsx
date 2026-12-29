import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginCard } from '@presentation/features/auth/components/LoginCard';
import { MessageComposer } from '@presentation/features/chat/components/MessageComposer';
import { renderWithProviders } from './support/renderWithProviders';

describe('keyboard navigation', () => {
  it('moves through the login form fields in reading order with Tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginCard onSignedIn={vi.fn()} onRequestRegister={vi.fn()} />);
    const email = screen.getByLabelText(/E-posta/, { selector: 'input' });
    const password = screen.getByLabelText(/^Şifre/, { selector: 'input' });

    await user.click(email);
    await user.tab();
    expect(password).toHaveFocus();

    // The submit button is reachable from the keyboard after the password controls.
    const submit = screen.getByRole('button', { name: 'Çalışma Alanına Gir' });
    for (let step = 0; step < 5 && document.activeElement !== submit; step += 1) {
      await user.tab();
    }
    expect(submit).toHaveFocus();
  });

  it('skips disabled composer actions until a draft is typed', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MessageComposer onSend={vi.fn(() => null)} onPin={vi.fn(() => null)} />,
    );
    const input = screen.getByRole('textbox', { name: 'Mesaj' });

    await user.click(input);
    await user.tab();
    expect(input).not.toHaveFocus();
    expect(screen.getByRole('button', { name: 'Mesajı gönder' })).not.toHaveFocus();

    await user.click(input);
    await user.type(input, 'Merhaba');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Taslağı not olarak sabitle' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Mesajı gönder' })).toHaveFocus();
  });
});
