import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '@/store/auth.store';

describe('useAuthStore', () => {
	beforeEach(() => {
		useAuthStore.setState({
			user: null,
			status: 'idle',
			error: null,
		});
	});

	it('marks ADMIN users as authenticated and CLIENT users as forbidden', () => {
		useAuthStore.getState().setSession({
			id: '1',
			firstName: 'Admin',
			lastName: 'User',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
		});

		expect(useAuthStore.getState().status).toBe('authenticated');
		expect(useAuthStore.getState().user?.email).toBe('admin@armoniq.com');

		useAuthStore.getState().setSession({
			id: '2',
			firstName: 'Regular',
			lastName: 'Client',
			email: 'client@armoniq.com',
			role: 'CLIENT',
		});

		expect(useAuthStore.getState().status).toBe('forbidden');
	});

	it('updates status, errors, forbidden state, and clears session', () => {
		useAuthStore.getState().setStatus('loading');
		expect(useAuthStore.getState().status).toBe('loading');

		useAuthStore.getState().setError('Invalid credentials');
		expect(useAuthStore.getState().error).toBe('Invalid credentials');

		useAuthStore.getState().markForbidden();
		expect(useAuthStore.getState().status).toBe('forbidden');

		useAuthStore.getState().clearSession();
		expect(useAuthStore.getState().user).toBeNull();
		expect(useAuthStore.getState().status).toBe('unauthenticated');
		expect(useAuthStore.getState().error).toBeNull();
	});
});
