import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardView } from '@/components/Feature/Dashboard/DashboardView/DashboardView';
import { createQueryClient } from '@/lib/query-client';
import { ApiClientError } from '@/services/api/api-error';
import { dashboardService } from '@/services/api/dashboard.service';
import { useAuthStore } from '@/store/auth.store';

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		replace: vi.fn(),
		push: vi.fn(),
	}),
	usePathname: () => '/dashboard',
}));

const TODAY_ISO = new Date().toISOString();

describe('Dashboard Overview Integration', () => {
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
			sessionExpiresAt: Date.now() + 600_000,
			sessionExpired: false,
		});
	});

	it('hydrates sales KPIs, charts, recent orders, product overview, and supports range switching and refresh', async () => {
		const user = userEvent.setup();
		const queryClient = createQueryClient();

		const ordersSpy = vi
			.spyOn(dashboardService, 'getOrders')
			.mockResolvedValue({
				data: [
					{
						id: '507f1f77bcf86cd799439088',
						userId: 'u1',
						customer: {
							id: 'u1',
							firstName: 'Diego',
							lastName: 'Castro',
							email: 'diego@example.com',
						},
						items: [
							{
								productId: 'p1',
								name: 'Fender Jazz Bass',
								price: 1350,
								quantity: 1,
								subtotal: 1350,
							},
						],
						subtotal: 1350,
						shippingCost: 0,
						total: 1350,
						status: 'DELIVERED',
						paymentMethod: 'WOMPI',
						paymentStatus: 'COMPLETED',
						createdAt: TODAY_ISO,
						updatedAt: TODAY_ISO,
					},
				],
				meta: {
					page: 1,
					limit: 100,
					total: 1,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});

		vi.spyOn(dashboardService, 'getProducts').mockResolvedValue({
			data: [
				{
					id: 'p1',
					name: 'Fender Jazz Bass',
					slug: 'fender-jazz-bass',
					price: 1350,
					stock: 3,
					images: [],
					categoryId: 'cat-bass',
					rating: 4.9,
					reviewCount: 8,
					isFeatured: true,
					isActive: true,
					createdAt: TODAY_ISO,
					updatedAt: TODAY_ISO,
				},
			],
			meta: {
				page: 1,
				limit: 100,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		vi.spyOn(dashboardService, 'getCategories').mockResolvedValue([
			{
				id: 'cat-bass',
				name: 'Bass Guitars',
				slug: 'bass-guitars',
				isActive: true,
				createdAt: TODAY_ISO,
				updatedAt: TODAY_ISO,
			},
		]);

		vi.spyOn(dashboardService, 'getUsers').mockResolvedValue({
			data: [
				{
					id: 'u1',
					role: 'CLIENT',
					firstName: 'Diego',
					lastName: 'Castro',
					email: 'diego@example.com',
					isActive: true,
					isEmailVerified: true,
					createdAt: TODAY_ISO,
					updatedAt: TODAY_ISO,
				},
			],
			meta: {
				page: 1,
				limit: 100,
				total: 1,
				pages: 1,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		render(
			<QueryClientProvider client={queryClient}>
				<DashboardView />
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole('heading', { name: /Welcome back, Isabella/i }),
		).toBeInTheDocument();

		await waitFor(() => {
			expect(screen.getByText('Diego Castro')).toBeInTheDocument();
		});

		expect(screen.getByText('#99439088')).toBeInTheDocument();
		expect(screen.getAllByText('$1,350.00').length).toBeGreaterThan(0);
		expect(screen.getAllByText('Fender Jazz Bass').length).toBeGreaterThan(
			0,
		);
		expect(screen.getByText('3 left')).toBeInTheDocument();

		// Switch time range to 7D
		const sevenDayBtn = screen.getByRole('button', { name: '7D' });
		await user.click(sevenDayBtn);
		expect(sevenDayBtn).toHaveAttribute('aria-pressed', 'true');

		// Trigger manual refresh
		await user.click(
			screen.getByRole('button', { name: /Refresh dashboard data/i }),
		);
		await waitFor(() => {
			expect(ordersSpy.mock.calls.length).toBeGreaterThanOrEqual(2);
		});
	});

	it('recovers gracefully when an individual widget API call fails and user retries', async () => {
		const user = userEvent.setup();
		const queryClient = new QueryClient({
			defaultOptions: {
				queries: { retry: false },
			},
		});

		vi.spyOn(dashboardService, 'getOrders').mockResolvedValue({
			data: [],
			meta: {
				page: 1,
				limit: 100,
				total: 0,
				pages: 0,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});
		const productsSpy = vi
			.spyOn(dashboardService, 'getProducts')
			.mockRejectedValueOnce(
				new ApiClientError({
					message: 'Service unavailable',
					statusCode: 503,
				}),
			)
			.mockResolvedValueOnce({
				data: [],
				meta: {
					page: 1,
					limit: 100,
					total: 0,
					pages: 0,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			});
		vi.spyOn(dashboardService, 'getCategories').mockResolvedValue([]);
		vi.spyOn(dashboardService, 'getUsers').mockResolvedValue({
			data: [],
			meta: {
				page: 1,
				limit: 100,
				total: 0,
				pages: 0,
				hasNextPage: false,
				hasPreviousPage: false,
			},
		});

		render(
			<QueryClientProvider client={queryClient}>
				<DashboardView />
			</QueryClientProvider>,
		);

		await waitFor(
			() => {
				expect(
					screen.getByText(/Unable to load product inventory/i),
				).toBeInTheDocument();
			},
			{ timeout: 5000 },
		);

		const retryButtons = screen.getAllByRole('button', { name: /Retry/i });
		await user.click(retryButtons[0]!);

		await waitFor(() => {
			expect(productsSpy).toHaveBeenCalledTimes(2);
			expect(
				screen.getByText(/Your catalog is empty/i),
			).toBeInTheDocument();
		});
	});
});
