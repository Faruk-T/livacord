import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '@presentation/features/auth/components/AuthGuard';

describe('AuthGuard', () => {
  it('renders the protected page for an authenticated user', () => {
    const onUnauthenticated = vi.fn();
    render(
      <AuthGuard isAuthenticated onUnauthenticated={onUnauthenticated}>
        <main>workspace</main>
      </AuthGuard>,
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(onUnauthenticated).not.toHaveBeenCalled();
  });

  it('hides the page and asks to redirect without a session', () => {
    const onUnauthenticated = vi.fn();
    render(
      <AuthGuard isAuthenticated={false} onUnauthenticated={onUnauthenticated}>
        <main>workspace</main>
      </AuthGuard>,
    );

    expect(screen.queryByRole('main')).not.toBeInTheDocument();
    expect(onUnauthenticated).toHaveBeenCalledTimes(1);
  });
});
