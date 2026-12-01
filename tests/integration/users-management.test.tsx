import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { UserDetailView } from '@/components/Feature/Users/UserDetailView/UserDetailView';
import { UsersManager } from '@/components/Feature/Users/UsersManager/UsersManager';
import { ApiClientError } from '@/services/api/api-error';
import { ordersService } from '@/services/api/orders.service';
import { usersService } from '@/services/api/users.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { AdminOrderDetail } from '@/types/order.types';
import type { AdminUserRecord, LoginAttemptRecord } from '@/types/user.types';

const MOCK_USERS: AdminUserRecord[] = [
	{
		id: 'admin-1',
		role: 'ADMIN',
		firstName: 'Isabella',
		lastName: 'Bedoya',
		email: 'admin@armoniq.com',
		phone: '+573001234567',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-10-01T10:00:00.000Z',
		updatedAt: '2026-11-01T10:00:00.000Z',
	},
	{
		id: 'user-2',
		role: 'CLIENT',
		firstName: 'Diego',
		lastName: 'Ramírez',
		email: 'diego@armoniq.test',
		phone: '+573109998877',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-11-12T10:00:00.000Z',
		updatedAt: '2026-11-12T10:00:00.000Z',
	},
	{
		id: 'user-3',
		role: 'CLIENT',
		firstName: 'Sofía',
		lastName: 'Torres',
		email: 'sofia@armoniq.test',
		isActive: false,
		isEmailVerified: false,
		createdAt: '2026-11-22T10:00:00.000Z',
		updatedAt: '2026-11-22T10:00:00.000Z',
	},
];

const MOCK_USER_ORDERS: AdminOrderDetail[] = [
	{
		id: '507f1f77bcf86cd799439201',
		userId: 'user-2',
		items: [
			{
				productId: 'p1',
				name: 'Gibson Les Paul Standard',
				price: 2499,
				quantity: 1,
				subtotal: 2499,
			},
		],
		subtotal: 2499,
		shippingCost: 0,
		total: 2499,
		status: 'DELIVERED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		shippingAddress: {
			name: 'Rehearsal Loft',
			address: 'Calle 85 #12-30',
			city: 'Bogotá',
			state: 'Cundinamarca',
			country: 'Colombia',
		},
		createdAt: '2026-11-15T12:00:00.000Z',
		updatedAt: '2026-11-18T12:00:00.000Z',
	},
];

const MOCK_ATTEMPTS: LoginAttemptRecord[] = [
	...Array.from({ length: 5 }, (_, idx) => ({
		id: `att-fail-${idx}`,
		email: 'diego@armoniq.test',
		userId: 'user-2',
		ip: '198.51.100.25',
		userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0',
		timestamp: new Date().toISOString(),
		success: false,
		reason: 'INVALID_CREDENTIALS' as const,
	})),
	{
		id: 'att-ok-1',
		email: 'admin@armoniq.com',
		userId: 'admin-1',
		ip: '203.0.113.10',
		userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari/605',
		timestamp: new Date().toISOString(),
		success: true,
		reason: 'SUCCESS',
	},
];

function createTestClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
}

describe('Users Management & Login Attempt History Integration', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		useAuthStore.setState({
			user: {
				id: 'admin-1',
				firstName: 'Isabella',
				lastName: 'Bedoya',
				email: 'admin@armoniq.com',
				role: 'ADMIN',
			},
			status: 'authenticated',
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

	it(
		'lists users, filters, sorts, manages account activation, and displays login attempt security tab',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			vi.spyOn(usersService, 'list').mockResolvedValue({
				data: MOCK_USERS,
				meta: {
					page: 1,
					limit: 10,
					total: 3,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			const updateSpy = vi
				.spyOn(usersService, 'update')
				.mockResolvedValue({
					...MOCK_USERS[1]!,
					isActive: false,
				});
			vi.spyOn(usersService, 'listLoginAttempts').mockResolvedValue({
				attempts: MOCK_ATTEMPTS,
				total: MOCK_ATTEMPTS.length,
				endpointAvailable: true,
			});

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<UsersManager />
				</QueryClientProvider>,
			);

			expect(await screen.findByText('Diego Ramírez')).toBeInTheDocument();
			expect(screen.getByText('Sofía Torres')).toBeInTheDocument();

			// Self account deactivate button is disabled
			expect(
				screen.getByRole('button', {
					name: 'Deactivate Isabella Bedoya',
				}),
			).toBeDisabled();

			// Sort by User column
			await user.click(screen.getByRole('button', { name: 'User' }));
			expect(
				screen.getByText(/Sorted users by User, ascending/i),
			).toBeInTheDocument();

			// Filter by role & search, then reset
			await user.selectOptions(
				screen.getByLabelText(/Filter users by role/i),
				'CLIENT',
			);
			await user.type(
				screen.getByLabelText(/Search users/i),
				'diego@armoniq.test',
			);
			expect(screen.getByText('Diego Ramírez')).toBeInTheDocument();
			expect(screen.queryByText('Sofía Torres')).not.toBeInTheDocument();
			await user.click(screen.getByRole('button', { name: /Reset/i }));

			// Deactivate user via confirmation dialog
			await user.click(
				screen.getByRole('button', { name: 'Deactivate Diego Ramírez' }),
			);
			await user.click(
				screen.getByRole('button', { name: 'Deactivate Account' }),
			);
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith('user-2', {
					isActive: false,
				});
			});

			// Switch to Login Attempt History tab
			await user.click(
				screen.getByRole('tab', { name: /Login Attempt History/i }),
			);
			expect(
				await screen.findByText(
					/Elevated Brute-Force \/ Lockout Activity/i,
				),
			).toBeInTheDocument();
			expect(screen.getAllByText('198.51.100.25').length).toBeGreaterThan(
				0,
			);

			// Filter login attempts to successful only
			await user.selectOptions(
				screen.getByLabelText(/Filter login attempts by outcome/i),
				'success',
			);
			expect(screen.getByText('203.0.113.10')).toBeInTheDocument();
			expect(screen.queryByText('198.51.100.25')).not.toBeInTheDocument();
			unmount();

			// API error state
			const errClient = createTestClient();
			vi.spyOn(usersService, 'list').mockRejectedValueOnce(
				new ApiClientError({ message: 'Failed', statusCode: 500 }),
			);
			render(
				<QueryClientProvider client={errClient}>
					<UsersManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/Unable to load users/i),
			).toBeInTheDocument();
		},
		15_000,
	);

	it(
		'renders full user details, merged addresses, orders tab, role/status management, and self-guard',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			let activeRecord: AdminUserRecord = { ...MOCK_USERS[1]! };
			vi.spyOn(usersService, 'getById').mockImplementation(async () => ({
				...activeRecord,
			}));
			vi.spyOn(usersService, 'getUserAddresses').mockResolvedValue([]);
			vi.spyOn(ordersService, 'listAdmin').mockResolvedValue({
				data: MOCK_USER_ORDERS,
				meta: {
					page: 1,
					limit: 50,
					total: 1,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			vi.spyOn(usersService, 'listLoginAttempts').mockResolvedValue({
				attempts: [],
				total: 0,
				endpointAvailable: false,
			});
			const updateSpy = vi
				.spyOn(usersService, 'update')
				.mockImplementation(async (_id, payload) => {
					activeRecord = { ...activeRecord, ...payload };
					return { ...activeRecord };
				});

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<UserDetailView userId="user-2" />
				</QueryClientProvider>,
			);

			// Profile & order-derived delivery address shown
			expect(
				await screen.findByRole('heading', { name: 'Diego Ramírez' }),
			).toBeInTheDocument();
			expect(screen.getByText('Rehearsal Loft')).toBeInTheDocument();
			expect(screen.getByText('Calle 85 #12-30')).toBeInTheDocument();

			// Promote role to Administrator with confirmation
			await user.click(
				screen.getByRole('button', {
					name: /Promote to Administrator/i,
				}),
			);
			await user.click(
				screen.getByRole('button', { name: 'Confirm Role Change' }),
			);
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith('user-2', {
					role: 'ADMIN',
				});
			});

			// Deactivate user with confirmation
			await user.click(
				screen.getByRole('button', { name: 'Deactivate Account' }),
			);
			const confirmButtons = screen.getAllByRole('button', {
				name: 'Deactivate Account',
			});
			await user.click(confirmButtons[confirmButtons.length - 1]!);
			await waitFor(() => {
				expect(updateSpy).toHaveBeenCalledWith('user-2', {
					isActive: false,
				});
			});

			// Switch to Orders tab
			await user.click(screen.getByRole('tab', { name: /Orders/i }));
			expect(screen.getByText('#99439201')).toBeInTheDocument();

			// Switch to Login Attempts tab -> graceful unavailable notice
			await user.click(
				screen.getByRole('tab', { name: /Login Attempts/i }),
			);
			expect(
				await screen.findByText(
					/Login attempt telemetry endpoint not mounted/i,
				),
			).toBeInTheDocument();
			unmount();

			// Self-account security guard when viewing own admin profile
			const selfClient = createTestClient();
			vi.spyOn(usersService, 'getById').mockResolvedValueOnce(
				MOCK_USERS[0]!,
			);
			vi.spyOn(usersService, 'getUserAddresses').mockResolvedValueOnce([]);
			vi.spyOn(ordersService, 'listAdmin').mockResolvedValueOnce({
				data: [],
				meta: {
					page: 1,
					limit: 50,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
			render(
				<QueryClientProvider client={selfClient}>
					<UserDetailView userId="admin-1" />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(
					/Self-deactivation and role demotion are locked/i,
				),
			).toBeInTheDocument();
		},
		15_000,
	);
});
