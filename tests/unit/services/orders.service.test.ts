import { beforeEach, describe, expect, it, vi } from 'vitest';
import { httpClient } from '@/services/api/http-client';
import { ordersService } from '@/services/api/orders.service';

describe('ordersService', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it('lists administrative orders with cleaned query parameters and fetches order by id', async () => {
		const getSpy = vi.spyOn(httpClient, 'get');
		getSpy.mockResolvedValueOnce({
			data: {
				data: [],
				meta: {
					page: 1,
					limit: 10,
					total: 0,
					pages: 1,
					hasNextPage: false,
					hasPreviousPage: false,
				},
			},
		} as never);

		await ordersService.listAdmin({
			page: 2,
			limit: 10,
			status: 'PROCESSING',
			paymentStatus: 'COMPLETED',
			paymentMethod: 'WOMPI',
			userId: '  u123  ',
			search: '  TRK-55  ',
			sortBy: 'total',
			sortOrder: 'asc',
		});

		expect(getSpy).toHaveBeenCalledWith('/orders/admin', {
			params: {
				page: 2,
				limit: 10,
				status: 'PROCESSING',
				paymentStatus: 'COMPLETED',
				paymentMethod: 'WOMPI',
				userId: 'u123',
				search: 'TRK-55',
				sortBy: 'total',
				sortOrder: 'asc',
			},
		});

		getSpy.mockResolvedValueOnce({
			data: { id: 'ord-1', status: 'PENDING' },
		} as never);
		const detail = await ordersService.getById('ord-1');
		expect(detail.id).toBe('ord-1');
		expect(getSpy).toHaveBeenLastCalledWith('/orders/ord-1');
	});

	it('updates order status, tracking number, and cancellation via PATCH endpoints', async () => {
		const patchSpy = vi.spyOn(httpClient, 'patch');
		patchSpy
			.mockResolvedValueOnce({ data: { id: 'ord-1', status: 'CONFIRMED' } } as never)
			.mockResolvedValueOnce({
				data: {
					id: 'ord-1',
					status: 'SHIPPED',
					trackingNumber: 'TRK-900',
					shippingCarrier: 'DHL Express',
				},
			} as never)
			.mockResolvedValueOnce({
				data: { id: 'ord-1', status: 'CANCELLED' },
			} as never);

		await ordersService.updateStatus('ord-1', {
			status: 'CONFIRMED',
			notes: '  Checked payment  ',
		});
		expect(patchSpy).toHaveBeenNthCalledWith(1, '/orders/ord-1/status', {
			status: 'CONFIRMED',
			notes: 'Checked payment',
		});

		await ordersService.updateTracking('ord-1', {
			trackingNumber: '  TRK-900  ',
			shippingCarrier: '  DHL Express ',
		});
		expect(patchSpy).toHaveBeenNthCalledWith(2, '/orders/ord-1/tracking', {
			trackingNumber: 'TRK-900',
			shippingCarrier: 'DHL Express',
		});

		await ordersService.cancel('ord-1', { reason: '  Out of stock  ' });
		expect(patchSpy).toHaveBeenNthCalledWith(3, '/orders/ord-1/cancel', {
			reason: 'Out of stock',
		});
	});
});
