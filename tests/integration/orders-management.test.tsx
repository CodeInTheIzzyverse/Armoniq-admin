import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OrderDetailView } from '@/components/Feature/Orders/OrderDetailView/OrderDetailView';
import { OrdersManager } from '@/components/Feature/Orders/OrdersManager/OrdersManager';
import { ApiClientError } from '@/services/api/api-error';
import { ordersService } from '@/services/api/orders.service';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { AdminOrderDetail } from '@/types/order.types';

const MOCK_ORDERS: AdminOrderDetail[] = [
	{
		id: '507f1f77bcf86cd799439101',
		userId: '507f1f77bcf86cd7994390a1',
		customer: {
			id: '507f1f77bcf86cd7994390a1',
			firstName: 'Laura',
			lastName: 'Mendoza',
			email: 'laura@armoniq.test',
			phone: '+573105551234',
		},
		items: [
			{
				productId: 'prod-1',
				name: 'Fender Stratocaster Pro II',
				price: 1500,
				quantity: 1,
				image: 'https://res.cloudinary.com/armoniq/image/upload/v1/strat.webp',
				subtotal: 1500,
			},
			{
				productId: 'prod-2',
				name: 'Ernie Ball Strings Pack',
				price: 15,
				quantity: 2,
				subtotal: 30,
			},
		],
		subtotal: 1530,
		shippingCost: 0,
		total: 1530,
		status: 'CONFIRMED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		shippingAddress: {
			name: 'Studio North',
			address: 'Carrera 15 #93-40',
			details: 'Oficina 402',
			city: 'Bogotá',
			state: 'Cundinamarca',
			country: 'Colombia',
			postalCode: '110221',
		},
		notes: 'Call 15 minutes before delivery.',
		createdAt: '2026-11-18T15:30:00.000Z',
		updatedAt: '2026-11-18T16:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439102',
		userId: '507f1f77bcf86cd7994390a2',
		customer: {
			id: '507f1f77bcf86cd7994390a2',
			firstName: 'Carlos',
			lastName: 'Pardo',
			email: 'carlos@armoniq.test',
		},
		items: [
			{
				productId: 'prod-3',
				name: 'Roland FP-30X Piano',
				price: 750,
				quantity: 1,
				subtotal: 750,
			},
		],
		subtotal: 750,
		shippingCost: 20,
		total: 770,
		status: 'SHIPPED',
		paymentMethod: 'CASH_ON_DELIVERY',
		paymentStatus: 'PENDING',
		trackingNumber: 'TRK-778899',
		shippingCarrier: 'Coordinadora',
		shippingAddress: {
			name: 'Home',
			address: 'Calle 45 #10-12',
			city: 'Medellín',
			state: 'Antioquia',
			country: 'Colombia',
		},
		createdAt: '2026-11-26T09:00:00.000Z',
		updatedAt: '2026-11-27T11:00:00.000Z',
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

describe('Orders Management Integration', () => {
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
		'lists orders, supports sorting, multi-criteria filters, date range validation, reset, and error state',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			const listSpy = vi
				.spyOn(ordersService, 'listAdmin')
				.mockResolvedValue({
					data: MOCK_ORDERS,
					meta: {
						page: 1,
						limit: 10,
						total: 2,
						pages: 1,
						hasNextPage: false,
						hasPreviousPage: false,
					},
				});

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<OrdersManager />
				</QueryClientProvider>,
			);

			expect(await screen.findByText('Laura Mendoza')).toBeInTheDocument();
			expect(screen.getByText('Carlos Pardo')).toBeInTheDocument();
			expect(screen.getByText('TRK-778899')).toBeInTheDocument();
			expect(screen.getByText('Not assigned')).toBeInTheDocument();

			// Sort by Total column and verify aria-sort + status announcement
			const totalSortBtn = screen.getByRole('button', { name: 'Total' });
			await user.click(totalSortBtn);
			await waitFor(() => {
				expect(listSpy).toHaveBeenLastCalledWith(
					expect.objectContaining({
						sortBy: 'total',
						sortOrder: 'asc',
					}),
				);
			});
			expect(
				screen.getByText(/Sorted orders by Total, ascending/i),
			).toBeInTheDocument();

			// Filter by status, payment status, and payment method
			await user.selectOptions(
				screen.getByLabelText(/Order Status/i),
				'CONFIRMED',
			);
			await user.selectOptions(
				screen.getByLabelText(/Payment Status/i),
				'COMPLETED',
			);
			await user.selectOptions(
				screen.getByLabelText(/Payment Method/i),
				'WOMPI',
			);
			await waitFor(() => {
				expect(listSpy).toHaveBeenLastCalledWith(
					expect.objectContaining({
						status: 'CONFIRMED',
						paymentStatus: 'COMPLETED',
						paymentMethod: 'WOMPI',
					}),
				);
			});

			// Filter by Customer locally
			await user.type(screen.getByLabelText(/^Customer$/i), 'laura@');
			expect(screen.getByText('Laura Mendoza')).toBeInTheDocument();
			expect(screen.queryByText('Carlos Pardo')).not.toBeInTheDocument();

			// Invalid date range shows validation error and empty filter state
			await user.type(screen.getByLabelText(/From Date/i), '2026-11-28');
			await user.type(screen.getByLabelText(/To Date/i), '2026-11-10');
			expect(
				screen.getByText(/cannot be later than/i),
			).toBeInTheDocument();
			expect(
				screen.getByText(/No orders match your filters/i),
			).toBeInTheDocument();

			// Reset filters restores all rows
			await user.click(screen.getByRole('button', { name: /Reset/i }));
			expect(await screen.findByText('Carlos Pardo')).toBeInTheDocument();
			unmount();

			// API error state with retry
			const errClient = createTestClient();
			vi.spyOn(ordersService, 'listAdmin').mockRejectedValueOnce(
				new ApiClientError({ message: 'Server error', statusCode: 500 }),
			);
			render(
				<QueryClientProvider client={errClient}>
					<OrdersManager />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/Unable to load orders/i),
			).toBeInTheDocument();
		},
		15_000,
	);

	it(
		'renders complete order details, transitions order status, confirms cancellation, and updates tracking number',
		async () => {
			const user = userEvent.setup();
			const queryClient = createTestClient();

			let currentOrder: AdminOrderDetail = { ...MOCK_ORDERS[0]! };
			vi.spyOn(ordersService, 'getById').mockImplementation(async () => ({
				...currentOrder,
			}));
			const updateStatusSpy = vi
				.spyOn(ordersService, 'updateStatus')
				.mockImplementation(async (_id, payload) => {
					currentOrder = {
						...currentOrder,
						status: payload.status,
						...(payload.notes ? { notes: payload.notes } : {}),
						...(payload.status === 'CANCELLED'
							? {
									cancelledReason:
										payload.notes ??
										'Cancelled by administrator',
								}
							: {}),
					};
					return { ...currentOrder };
				});
			const updateTrackingSpy = vi
				.spyOn(ordersService, 'updateTracking')
				.mockImplementation(async (_id, payload) => {
					currentOrder = {
						...currentOrder,
						status: 'SHIPPED',
						trackingNumber: payload.trackingNumber,
						shippingCarrier: payload.shippingCarrier,
					};
					return { ...currentOrder };
				});

			const { unmount } = render(
				<QueryClientProvider client={queryClient}>
					<OrderDetailView orderId={MOCK_ORDERS[0]!.id} />
				</QueryClientProvider>,
			);

			expect(
				await screen.findByText('Fender Stratocaster Pro II'),
			).toBeInTheDocument();
			expect(screen.getByText('Laura Mendoza')).toBeInTheDocument();
			expect(screen.getByText('Carrera 15 #93-40')).toBeInTheDocument();
			expect(
				screen.getByText(/Call 15 minutes before delivery/i),
			).toBeInTheDocument();

			// Auto-advance notice shown for CONFIRMED order
			expect(
				screen.getByText(/automatically advances this order to/i),
			).toBeInTheDocument();

			// Transition CONFIRMED -> PROCESSING
			await user.type(
				screen.getByLabelText(/Transition Note/i),
				'Packed in warehouse',
			);
			await user.click(
				screen.getByRole('button', { name: /Update to Processing/i }),
			);
			await waitFor(() => {
				expect(updateStatusSpy).toHaveBeenCalledWith(
					MOCK_ORDERS[0]!.id,
					{
						status: 'PROCESSING',
						notes: 'Packed in warehouse',
					},
				);
			});

			// Select carrier preset + enter tracking number -> auto-advances to SHIPPED
			await user.click(
				screen.getByRole('button', { name: 'DHL Express' }),
			);
			await user.type(
				screen.getByLabelText(/Tracking Number/i),
				'TRK-554433',
			);
			await user.click(
				screen.getByRole('button', { name: /Save Tracking Number/i }),
			);
			await waitFor(() => {
				expect(updateTrackingSpy).toHaveBeenCalledWith(
					MOCK_ORDERS[0]!.id,
					{
						trackingNumber: 'TRK-554433',
						shippingCarrier: 'DHL Express',
					},
				);
			});

			// Cancel order with ConfirmDialog
			await user.selectOptions(
				screen.getByLabelText(/Next Status Transition/i),
				'CANCELLED',
			);
			await user.type(
				screen.getByLabelText(/Cancellation Reason/i),
				'Duplicate order',
			);
			await user.click(
				screen.getByRole('button', { name: 'Cancel Order' }),
			);
			await user.click(
				screen.getByRole('button', { name: 'Confirm Cancellation' }),
			);
			await waitFor(() => {
				expect(updateStatusSpy).toHaveBeenLastCalledWith(
					MOCK_ORDERS[0]!.id,
					{
						status: 'CANCELLED',
						notes: 'Duplicate order',
					},
				);
			});
			expect(
				await screen.findByText(/This order was cancelled/i),
			).toBeInTheDocument();
			expect(
				screen.getByText(
					/Tracking numbers cannot be assigned to cancelled orders/i,
				),
			).toBeInTheDocument();
			unmount();

			// Delivered terminal state & COD notice / Error state
			const deliveredClient = createTestClient();
			vi.spyOn(ordersService, 'getById').mockResolvedValueOnce({
				...MOCK_ORDERS[1]!,
				status: 'DELIVERED',
				paymentStatus: 'COMPLETED',
			});
			const { unmount: unmountDelivered } = render(
				<QueryClientProvider client={deliveredClient}>
					<OrderDetailView orderId={MOCK_ORDERS[1]!.id} />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/final delivered state/i),
			).toBeInTheDocument();
			unmountDelivered();

			const errClient = createTestClient();
			vi.spyOn(ordersService, 'getById').mockRejectedValueOnce(
				new ApiClientError({ message: 'Not found', statusCode: 404 }),
			);
			render(
				<QueryClientProvider client={errClient}>
					<OrderDetailView orderId="missing-order" />
				</QueryClientProvider>,
			);
			expect(
				await screen.findByText(/Unable to load order details/i),
			).toBeInTheDocument();
		},
		15_000,
	);
});
