import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MOCK_TAKEN_EMAIL } from '@infrastructure/auth/MockAuthAdapter';
import { RegisterCard } from '@presentation/features/auth/components/RegisterCard';
import { renderWithProviders } from './support/renderWithProviders';

const field = (label: RegExp) => screen.getByLabelText(label, { selector: 'input' });

function renderRegisterCard() {
  const onRegistered = vi.fn();
  renderWithProviders(<RegisterCard onRegistered={onRegistered} onRequestLogin={vi.fn()} />);
  return {
    user: userEvent.setup(),
    onRegistered,
    displayName: field(/Ad Soyad/),
    email: field(/E-posta/),
    password: field(/^Şifre(?! Tekrar)/),
    confirmation: field(/Şifre Tekrar/),
    terms: screen.getByRole('checkbox'),
    submit: screen.getByRole('button', { name: 'Hesap Oluştur' }),
  };
}

describe('RegisterCard', () => {
  it('lists every required field error when submitted empty', async () => {
    const { user, submit, onRegistered } = renderRegisterCard();
    await user.click(submit);

    expect(screen.getByText('Ad soyad zorunludur.')).toBeInTheDocument();
    expect(screen.getByText('E-posta adresi zorunludur.')).toBeInTheDocument();
    expect(screen.getByText('Şifre zorunludur.')).toBeInTheDocument();
    expect(
      screen.getByText('Devam etmek için koşulları kabul etmelisiniz.'),
    ).toBeInTheDocument();
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('shows the strength meter only after typing a password', async () => {
    const { user, password } = renderRegisterCard();
    expect(screen.queryByText(/Şifre gücü/)).not.toBeInTheDocument();

    await user.type(password, 'GizliSifre-2026');
    expect(screen.getByText('Şifre gücü: Güçlü')).toBeInTheDocument();
  });

  it('clears the mismatch error once the password is edited', async () => {
    const { user, password, confirmation, submit } = renderRegisterCard();
    await user.type(password, 'gizlisifre1');
    await user.type(confirmation, 'baskasifre1');
    await user.click(submit);
    expect(screen.getByText('Şifreler eşleşmiyor.')).toBeInTheDocument();

    await user.type(password, 'x');
    expect(screen.queryByText('Şifreler eşleşmiyor.')).not.toBeInTheDocument();
  });

  it('shows a rejection when the email is already registered', async () => {
    const { user, displayName, email, password, confirmation, terms, submit } =
      renderRegisterCard();
    await user.type(displayName, 'Kerem Çelik');
    await user.type(email, MOCK_TAKEN_EMAIL);
    await user.type(password, 'gizlisifre1');
    await user.type(confirmation, 'gizlisifre1');
    await user.click(terms);
    await user.click(submit);

    expect(
      await screen.findByText('Bu e-posta adresiyle zaten bir hesap var.', {}, { timeout: 2000 }),
    ).toBeInTheDocument();
  });

  it('registers with valid input', async () => {
    const { user, displayName, email, password, confirmation, terms, submit, onRegistered } =
      renderRegisterCard();
    await user.type(displayName, 'Kerem Çelik');
    await user.type(email, 'yeni@livacord.dev');
    await user.type(password, 'gizlisifre1');
    await user.type(confirmation, 'gizlisifre1');
    await user.click(terms);
    await user.click(submit);

    await vi.waitFor(() => expect(onRegistered).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(onRegistered.mock.calls[0]?.[0]).toMatchObject({ displayName: 'Kerem Çelik' });
  });
});
