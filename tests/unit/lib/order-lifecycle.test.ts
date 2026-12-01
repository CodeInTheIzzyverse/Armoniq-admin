import { describe, expect, it } from 'vitest';
import {
	canUpdateOrderTracking,
	computeOrderSummaryMetrics,
	filterOrdersByCriteria,
	formatCustomerDisplayName,
	formatShippingAddressLines,
	getAllowedOrderTransitions,
	getOrderStepIndex,
	isDateRangeValid,
	isTerminalOrderStatus,
	willTrackingAdvanceToShipped,
} from '@/lib/order-lifecycle';
import {
	updateOrderStatusSchema,
	updateOrderTrackingSchema,
} from '@/lib/validations/order.schema';
import type { AdminOrderDetail } from '@/types/order.types';

const SAMPLE_ORDERS: AdminOrderDetail[] = [
	{
		id: '507f1f77bcf86cd799439001',
		userId: '507f1f77bcf86cd7994390aa',
		customer: {
			id: '507f1f77bcf86cd7994390aa',
			firstName: 'Camila',
			lastName: 'Rojas',
			email: 'camila@example.com',
			phone: '+573001112233',
		},
		items: [
			{
				productId: 'p1',
				name: 'Fender Telecaster Player',
				price: 899,
				quantity: 1,
				subtotal: 899,
			},
		],
		subtotal: 899,
		shippingCost: 0,
		total: 899,
		status: 'PENDING',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		trackingNumber: 'TRK-1001',
		shippingCarrier: 'Servientrega',
		createdAt: '2026-11-10T14:00:00.000Z',
		updatedAt: '2026-11-10T14:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439002',
		userId: '507f1f77bcf86cd7994390bb',
		items: [
			{
				productId: 'p2',
				name: 'Yamaha P-145 Digital Piano',
				price: 550,
				quantity: 2,
				subtotal: 1100,
			},
		],
		subtotal: 1100,
		shippingCost: 25,
		total: 1125,
		status: 'DELIVERED',
		paymentMethod: 'CASH_ON_DELIVERY',
		paymentStatus: 'COMPLETED',
		createdAt: '2026-11-25T10:00:00.000Z',
		updatedAt: '2026-11-26T10:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439003',
		userId: '507f1f77bcf86cd7994390cc',
		customer: {
			id: '507f1f77bcf86cd7994390cc',
			firstName: 'Mateo',
			lastName: 'Silva',
			email: 'mateo@example.com',
		},
		items: [],
		subtotal: 200,
		shippingCost: 0,
		total: 200,
		status: 'CANCELLED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'REFUNDED',
		createdAt: '2026-11-28T10:00:00.000Z',
		updatedAt: '2026-11-28T10:00:00.000Z',
	},
];

describe('order-lifecycle utilities and order Zod schemas', () => {
	it('enforces exact lifecycle transitions, terminal states, and tracking rules', () => {
		expect(getAllowedOrderTransitions('PENDING')).toEqual([
			'CONFIRMED',
			'CANCELLED',
		]);
		expect(getAllowedOrderTransitions('CONFIRMED')).toEqual([
			'PROCESSING',
			'CANCELLED',
		]);
		expect(getAllowedOrderTransitions('PROCESSING')).toEqual([
			'SHIPPED',
			'CANCELLED',
		]);
		expect(getAllowedOrderTransitions('SHIPPED')).toEqual([
			'DELIVERED',
			'CANCELLED',
		]);
		expect(getAllowedOrderTransitions('DELIVERED')).toEqual([]);
		expect(getAllowedOrderTransitions('CANCELLED')).toEqual([]);

		expect(isTerminalOrderStatus('DELIVERED')).toBe(true);
		expect(isTerminalOrderStatus('CANCELLED')).toBe(true);
		expect(isTerminalOrderStatus('PROCESSING')).toBe(false);

		expect(canUpdateOrderTracking('PROCESSING')).toBe(true);
		expect(canUpdateOrderTracking('CANCELLED')).toBe(false);
		expect(willTrackingAdvanceToShipped('CONFIRMED')).toBe(true);
		expect(willTrackingAdvanceToShipped('PROCESSING')).toBe(true);
		expect(willTrackingAdvanceToShipped('SHIPPED')).toBe(false);
		expect(getOrderStepIndex('SHIPPED')).toBe(3);
	});

	it('formats customer names and shipping address lines cleanly', () => {
		expect(formatCustomerDisplayName(SAMPLE_ORDERS[0]!)).toBe(
			'Camila Rojas',
		);
		expect(formatCustomerDisplayName(SAMPLE_ORDERS[1]!)).toBe(
			'Customer 4390BB',
		);
		expect(
			formatCustomerDisplayName({
				userId: 'u1',
				customer: {
					id: 'u1',
					firstName: '',
					lastName: '',
					email: 'only@email.com',
				},
			}),
		).toBe('only@email.com');

		expect(formatShippingAddressLines(undefined)).toEqual([]);
		expect(
			formatShippingAddressLines({
				name: 'Studio',
				address: 'Calle 100 #15-20',
				details: 'Apt 501',
				city: 'Bogotá',
				state: 'Cundinamarca',
				postalCode: '110221',
				country: 'Colombia',
			}),
		).toEqual([
			'Calle 100 #15-20',
			'Apt 501',
			'Bogotá, Cundinamarca, 110221',
			'Colombia',
		]);
	});

	it('validates date ranges, filters orders by multi-criteria, and computes summary metrics', () => {
		expect(isDateRangeValid('', '')).toBe(true);
		expect(isDateRangeValid('2026-11-01', '2026-11-30')).toBe(true);
		expect(isDateRangeValid('2026-11-30', '2026-11-01')).toBe(false);
		expect(isDateRangeValid('invalid', '2026-11-01')).toBe(true);

		expect(
			filterOrdersByCriteria(SAMPLE_ORDERS, { search: 'TRK-1001' }),
		).toHaveLength(1);
		expect(
			filterOrdersByCriteria(SAMPLE_ORDERS, { search: 'Yamaha' }),
		).toHaveLength(1);
		expect(
			filterOrdersByCriteria(SAMPLE_ORDERS, { customer: 'camila@' }),
		).toHaveLength(1);
		expect(
			filterOrdersByCriteria(SAMPLE_ORDERS, { customer: '+57300111' }),
		).toHaveLength(1);
		expect(
			filterOrdersByCriteria(SAMPLE_ORDERS, {
				dateFrom: '2026-11-20',
				dateTo: '2026-11-27',
			}).map((o) => o.id),
		).toEqual(['507f1f77bcf86cd799439002']);

		const metrics = computeOrderSummaryMetrics(SAMPLE_ORDERS, 12);
		expect(metrics).toEqual({
			totalOrders: 12,
			pendingCount: 1,
			inFulfillmentCount: 0,
			deliveredCount: 1,
			cancelledCount: 1,
			visibleRevenue: 2024,
		});
	});

	it('validates order status and tracking schemas with Zod', () => {
		expect(
			updateOrderStatusSchema.safeParse({
				status: 'CONFIRMED',
				notes: 'Verified by operations',
			}).success,
		).toBe(true);

		expect(
			updateOrderStatusSchema.safeParse({
				status: 'INVALID_STATUS',
			}).success,
		).toBe(false);

		expect(
			updateOrderTrackingSchema.safeParse({
				trackingNumber: 'TRK-982347102',
				shippingCarrier: 'DHL Express',
			}).success,
		).toBe(true);

		expect(
			updateOrderTrackingSchema.safeParse({
				trackingNumber: 'ab',
			}).success,
		).toBe(false);

		expect(
			updateOrderTrackingSchema.safeParse({
				trackingNumber: 'TRK<script>',
			}).success,
		).toBe(false);
	});
});
