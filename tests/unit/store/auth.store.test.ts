import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/store/auth.store';

describe('useAuthStore', () => {
	beforeEach(() => {
		vi.useRealTimers();
		useAuthStore.setState({
			user: null,
			status: 'idle',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
	});

	it('marks ADMIN users as authenticated with optional expiry and CLIENT users as forbidden', () => {
		const now = 1_700_000_000_000;
		vi.spyOn(Date, 'now').mockReturnValue(now);

		useAuthStore.getState().setSession(
			{
				id: '1',
				firstName: 'Admin',
				lastName: 'User',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			900,
		);

		expect(useAuthStore.getState().status).toBe('authenticated');
		expect(useAuthStore.getState().user?.email).toBe('admin@armoniq.com');
		expect(useAuthStore.getState().sessionExpiresAt).toBe(now + 900_000);
		expect(useAuthStore.getState().sessionExpired).toBe(false);

		useAuthStore.getState().updateSessionExpiry(600);
		expect(useAuthStore.getState().sessionExpiresAt).toBe(now + 600_000);

		useAuthStore.getState().setSession({
			id: '2',
			firstName: 'Regular',
			lastName: 'Client',
			email: 'client@armoniq.com',
			role: 'CLIENT',
		});

		expect(useAuthStore.getState().status).toBe('forbidden');
		expect(useAuthStore.getState().sessionExpiresAt).toBeNull();
	});

	it('updates status, errors, forbidden state, session expiration, and clears session', () => {
		useAuthStore.getState().setStatus('loading');
		expect(useAuthStore.getState().status).toBe('loading');

		useAuthStore.getState().setError('Invalid credentials');
		expect(useAuthStore.getState().error).toBe('Invalid credentials');

		useAuthStore.getState().markForbidden();
		expect(useAuthStore.getState().status).toBe('forbidden');

		useAuthStore.getState().markSessionExpired();
		expect(useAuthStore.getState().status).toBe('unauthenticated');
		expect(useAuthStore.getState().sessionExpired).toBe(true);
		expect(useAuthStore.getState().sessionExpiresAt).toBeNull();

		useAuthStore.getState().clearSession();
		expect(useAuthStore.getState().user).toBeNull();
		expect(useAuthStore.getState().status).toBe('unauthenticated');
		expect(useAuthStore.getState().error).toBeNull();
		expect(useAuthStore.getState().sessionExpired).toBe(false);
	});
});
