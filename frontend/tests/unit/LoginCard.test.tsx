import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MOCK_REJECTED_PASSWORD } from '@infrastructure/auth/MockAuthAdapter';
import { LoginCard } from '@presentation/features/auth/components/LoginCard';
import { renderWithProviders } from './support/renderWithProviders';

function renderLoginCard() {
  const onSignedIn = vi.fn();
  renderWithProviders(<LoginCard onSignedIn={onSignedIn} onRequestRegister={vi.fn()} />);
  return {
    user: userEvent.setup(),
    onSignedIn,
    email: screen.getByLabelText(/E-posta/, { selector: 'input' }),
    password: screen.getByLabelText(/^Şifre/, { selector: 'input' }),
    submit: screen.getByRole('button', { name: 'Çalışma Alanına Gir' }),
  };
}

describe('LoginCard', () => {
  it('shows required errors when submitted empty', async () => {
    const { user, submit, onSignedIn } = renderLoginCard();
    await user.click(submit);

    expect(screen.getByText('E-posta adresi zorunludur.')).toBeInTheDocument();
    expect(screen.getByText('Şifre zorunludur.')).toBeInTheDocument();
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it('shows format errors for an invalid email and a short password', async () => {
    const { user, email, password, submit } = renderLoginCard();
    await user.type(email, 'kerem@');
    await user.type(password, 'kisa');
    await user.click(submit);

    expect(screen.getByText('Geçerli bir e-posta adresi girin.')).toBeInTheDocument();
    expect(screen.getByText('Şifre en az 8 karakter olmalıdır.')).toBeInTheDocument();
  });

  it('shows the rejection message when the credentials are wrong', async () => {
    const { user, email, password, submit, onSignedIn } = renderLoginCard();
    await user.type(email, 'kerem@livacord.dev');
    await user.type(password, MOCK_REJECTED_PASSWORD);
    await user.click(submit);

    expect(await screen.findByText('E-posta veya şifre hatalı.')).toBeInTheDocument();
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it('signs in with valid credentials and can be submitted with the keyboard', async () => {
    const { user, email, password, onSignedIn } = renderLoginCard();
    await user.type(email, 'kerem@livacord.dev');
    await user.type(password, 'gizlisifre1{Enter}');

    await vi.waitFor(() => expect(onSignedIn).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(onSignedIn.mock.calls[0]?.[0]).toMatchObject({ email: 'kerem@livacord.dev' });
  });
});
