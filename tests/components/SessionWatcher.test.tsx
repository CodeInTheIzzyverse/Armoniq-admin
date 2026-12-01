import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@/lib/query-client';
import { SessionWatcher } from '@/components/Feature/Auth/SessionWatcher';
import { authService } from '@/services/api/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		replace: vi.fn(),
		push: vi.fn(),
	}),
}));

describe('SessionWatcher', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.restoreAllMocks();
		vi.stubGlobal('BroadcastChannel', undefined);
		useAuthStore.setState({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'system',
			toasts: [],
		});
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('proactively refreshes access token before sessionExpiresAt', async () => {
		const queryClient = createQueryClient();
		const refreshSpy = vi
			.spyOn(authService, 'refresh')
			.mockResolvedValue({
				id: 'admin-1',
				firstName: 'Admin',
				lastName: 'User',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
				accessTokenExpiresIn: 900,
				refreshTokenExpiresIn: 604800,
			});

		const now = Date.now();
		useAuthStore.setState({
			user: {
				id: 'admin-1',
				firstName: 'Admin',
				lastName: 'User',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			status: 'authenticated',
			sessionExpiresAt: now + 70_000, // 70s from now -> refreshes in 10s
			sessionExpired: false,
		});

		render(
			<QueryClientProvider client={queryClient}>
				<SessionWatcher />
			</QueryClientProvider>,
		);

		await act(async () => {
			await vi.advanceTimersByTimeAsync(10_500);
		});

		expect(refreshSpy).toHaveBeenCalledTimes(1);
	});

	it('synchronizes logout, session_expired, and login events from other tabs', async () => {
		const queryClient = createQueryClient();
		const checkSessionSpy = vi
			.spyOn(authService, 'getCurrentUser')
			.mockResolvedValue({
				id: 'admin-1',
				firstName: 'Admin',
				lastName: 'User',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			});

		useAuthStore.getState().setSession({
			id: 'admin-1',
			firstName: 'Admin',
			lastName: 'User',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
		});

		render(
			<QueryClientProvider client={queryClient}>
				<SessionWatcher />
			</QueryClientProvider>,
		);

		act(() => {
			window.dispatchEvent(
				new StorageEvent('storage', {
					key: 'armoniq-admin-session-event',
					newValue: JSON.stringify({
						type: 'logout',
						timestamp: Date.now(),
					}),
				}),
			);
		});

		expect(useAuthStore.getState().status).toBe('unauthenticated');
		expect(useUiStore.getState().toasts[0]?.title).toBe('Signed out');

		act(() => {
			window.dispatchEvent(
				new StorageEvent('storage', {
					key: 'armoniq-admin-session-event',
					newValue: JSON.stringify({
						type: 'session_expired',
						timestamp: Date.now(),
					}),
				}),
			);
		});

		expect(useAuthStore.getState().sessionExpired).toBe(true);

		await act(async () => {
			window.dispatchEvent(
				new StorageEvent('storage', {
					key: 'armoniq-admin-session-event',
					newValue: JSON.stringify({
						type: 'login',
						timestamp: Date.now(),
					}),
				}),
			);
		});

		expect(checkSessionSpy).toHaveBeenCalledTimes(1);
	});
});
