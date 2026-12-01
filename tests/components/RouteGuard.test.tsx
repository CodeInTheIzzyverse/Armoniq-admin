import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import { createQueryClient } from '@/lib/query-client';
import { RouteGuard } from '@/components/Feature/Auth/RouteGuard';
import { useAuthStore } from '@/store/auth.store';

const mockReplace = vi.fn();
let mockPathname = '/orders';

vi.mock('next/navigation', () => ({
	usePathname: () => mockPathname,
	useRouter: () => ({
		replace: mockReplace,
		push: vi.fn(),
	}),
}));

describe('RouteGuard', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		mockReplace.mockReset();
		mockPathname = '/orders';
		useAuthStore.setState({
			user: null,
			status: 'unauthenticated',
			error: null,
			sessionExpiresAt: null,
			sessionExpired: false,
		});
	});

	it('redirects unauthenticated visitors with return URL and expiration reason', async () => {
		const queryClient = createQueryClient();
		useAuthStore.setState({
			user: null,
			status: 'unauthenticated',
			sessionExpired: true,
		});

		render(
			<QueryClientProvider client={queryClient}>
				<RouteGuard
					requiredPermission={ADMIN_PERMISSIONS.ORDERS_MANAGE}
				>
					<h1>Orders Management</h1>
				</RouteGuard>
			</QueryClientProvider>,
		);

		await waitFor(() => {
			expect(mockReplace).toHaveBeenCalledWith(
				'/login?reason=expired&redirect=%2Forders',
			);
		});
		expect(
			screen.queryByRole('heading', { name: 'Orders Management' }),
		).not.toBeInTheDocument();
	});

	it('renders loading state while session is being verified', () => {
		const queryClient = createQueryClient();
		useAuthStore.setState({
			user: null,
			status: 'loading',
		});

		render(
			<QueryClientProvider client={queryClient}>
				<RouteGuard>
					<h1>Orders Management</h1>
				</RouteGuard>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('status', {
				name: /Verifying administrator session/i,
			}),
		).toBeInTheDocument();
	});

	it('renders AccessDenied for authenticated non-admin users', () => {
		const queryClient = createQueryClient();
		useAuthStore.getState().setSession({
			id: 'client-1',
			firstName: 'Regular',
			lastName: 'Buyer',
			email: 'buyer@armoniq.com',
			role: 'CLIENT',
		});

		render(
			<QueryClientProvider client={queryClient}>
				<RouteGuard
					requiredPermission={ADMIN_PERMISSIONS.ORDERS_MANAGE}
				>
					<h1>Orders Management</h1>
				</RouteGuard>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('heading', { name: /Access Restricted/i }),
		).toBeInTheDocument();
		expect(screen.getByText('buyer@armoniq.com')).toBeInTheDocument();
	});

	it('renders protected content for authenticated ADMIN with required permission', () => {
		const queryClient = createQueryClient();
		useAuthStore.getState().setSession({
			id: 'admin-1',
			firstName: 'Admin',
			lastName: 'Lead',
			email: 'admin@armoniq.com',
			role: 'ADMIN',
		});

		render(
			<QueryClientProvider client={queryClient}>
				<RouteGuard
					requiredPermission={ADMIN_PERMISSIONS.ORDERS_MANAGE}
				>
					<h1>Orders Management</h1>
				</RouteGuard>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('heading', { name: 'Orders Management' }),
		).toBeInTheDocument();
	});
});
