import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/components/Providers/AppProviders';
import { AdminShell } from '@/components/Layout/AdminShell/AdminShell';
import { ApiClientError } from '@/services/api/api-error';
import { authService } from '@/services/api/auth.service';
import { resetHttpClientState } from '@/services/api/http-client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

const mockReplace = vi.fn();
let mockPathname = '/dashboard';

vi.mock('next/navigation', () => ({
	usePathname: () => mockPathname,
	useRouter: () => ({
		replace: mockReplace,
		push: vi.fn(),
	}),
}));

describe('Admin Session & Providers Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		mockReplace.mockReset();
		mockPathname = '/dashboard';
		resetHttpClientState();
		useAuthStore.setState({
			user: null,
			status: 'idle',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
		useUiStore.setState({
			sidebarCollapsed: false,
			mobileDrawerOpen: false,
			theme: 'dark',
			toasts: [],
		});
	});

	it('hydrates an authenticated ADMIN session, syncs document theme, and supports sign out', async () => {
		const user = userEvent.setup();
		vi.spyOn(authService, 'getCurrentUser').mockResolvedValue({
			id: 'admin-99',
			firstName: 'Mateo',
			lastName: 'Admin',
			email: 'mateo@armoniq.com',
			role: 'ADMIN',
		});
		const logoutSpy = vi
			.spyOn(authService, 'logout')
			.mockResolvedValue({ message: 'Logged out' });

		render(
			<AppProviders>
				<AdminShell>
					<h1>Protected Overview</h1>
				</AdminShell>
			</AppProviders>,
		);

		await waitFor(() => {
			expect(
				screen.getByRole('heading', { name: 'Protected Overview' }),
			).toBeInTheDocument();
		});

		expect(document.documentElement.dataset.theme).toBe('dark');
		expect(screen.getByText('Mateo Admin')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Sign out/i }));

		await waitFor(() => {
			expect(logoutSpy).toHaveBeenCalledTimes(1);
			expect(mockReplace).toHaveBeenCalledWith(
				'/login?reason=signed_out',
			);
		});
	});

	it('redirects unauthenticated visitors on private routes to /login preserving return path', async () => {
		mockPathname = '/products';
		vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
			new ApiClientError({
				message: 'Unauthorized',
				statusCode: 401,
			}),
		);

		render(
			<AppProviders>
				<AdminShell>
					<h1>Products Manager</h1>
				</AdminShell>
			</AppProviders>,
		);

		await waitFor(() => {
			expect(mockReplace).toHaveBeenCalledWith(
				'/login?redirect=%2Fproducts',
			);
		});
	});
});
