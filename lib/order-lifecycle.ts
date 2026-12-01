import { endOfDay, isValid, parseISO, startOfDay } from 'date-fns';
import type { StatusTone } from '@/components/UI/StatusBadge/StatusBadge';
import type {
	AdminOrderDetail,
	OrderShippingAddress,
	OrdersFilterCriteria,
	OrderStatus,
	OrderSummaryMetrics,
	PaymentMethod,
	PaymentStatus,
} from '@/types/order.types';

export const ORDER_ALLOWED_TRANSITIONS: Readonly<
	Record<OrderStatus, readonly OrderStatus[]>
> = {
	PENDING: ['CONFIRMED', 'CANCELLED'],
	CONFIRMED: ['PROCESSING', 'CANCELLED'],
	PROCESSING: ['SHIPPED', 'CANCELLED'],
	SHIPPED: ['DELIVERED', 'CANCELLED'],
	DELIVERED: [],
	CANCELLED: [],
};

export const ORDER_PIPELINE_STEPS: readonly OrderStatus[] = [
	'PENDING',
	'CONFIRMED',
	'PROCESSING',
	'SHIPPED',
	'DELIVERED',
];

export const ALL_ORDER_STATUSES: readonly OrderStatus[] = [
	'PENDING',
	'CONFIRMED',
	'PROCESSING',
	'SHIPPED',
	'DELIVERED',
	'CANCELLED',
];

export const ALL_PAYMENT_STATUSES: readonly PaymentStatus[] = [
	'PENDING',
	'COMPLETED',
	'FAILED',
	'REFUNDED',
];

export const ALL_PAYMENT_METHODS: readonly PaymentMethod[] = [
	'WOMPI',
	'CASH_ON_DELIVERY',
];

export const SHIPPING_CARRIER_PRESETS: readonly string[] = [
	'Servientrega',
	'Coordinadora',
	'Inter Rapidísimo',
	'Envía',
	'DHL Express',
	'FedEx',
	'UPS',
];

export const ORDER_STATUS_META: Readonly<
	Record<
		OrderStatus,
		{ label: string; description: string; tone: StatusTone }
	>
> = {
	PENDING: {
		label: 'Pending',
		description: 'Awaiting confirmation from store administration.',
		tone: 'warning',
	},
	CONFIRMED: {
		label: 'Confirmed',
		description: 'Order verified and ready to enter warehouse preparation.',
		tone: 'info',
	},
	PROCESSING: {
		label: 'Processing',
		description: 'Instruments are being inspected, tuned, and packed.',
		tone: 'accent',
	},
	SHIPPED: {
		label: 'Shipped',
		description: 'Handed over to the carrier with tracking information.',
		tone: 'info',
	},
	DELIVERED: {
		label: 'Delivered',
		description: 'Order completed and delivered to the customer.',
		tone: 'success',
	},
	CANCELLED: {
		label: 'Cancelled',
		description: 'Order cancelled and reserved product stock restored.',
		tone: 'danger',
	},
};

export const PAYMENT_STATUS_META: Readonly<
	Record<PaymentStatus, { label: string; tone: StatusTone }>
> = {
	PENDING: { label: 'Pending', tone: 'warning' },
	COMPLETED: { label: 'Completed', tone: 'success' },
	FAILED: { label: 'Failed', tone: 'danger' },
	REFUNDED: { label: 'Refunded', tone: 'neutral' },
};

export const PAYMENT_METHOD_LABELS: Readonly<Record<PaymentMethod, string>> = {
	WOMPI: 'Wompi Online',
	CASH_ON_DELIVERY: 'Cash on Delivery',
};

export function getAllowedOrderTransitions(
	status: OrderStatus,
): readonly OrderStatus[] {
	return ORDER_ALLOWED_TRANSITIONS[status] ?? [];
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
	return getAllowedOrderTransitions(status).length === 0;
}

export function canUpdateOrderTracking(status: OrderStatus): boolean {
	return status !== 'CANCELLED';
}

export function willTrackingAdvanceToShipped(status: OrderStatus): boolean {
	return status === 'CONFIRMED' || status === 'PROCESSING';
}

export function getOrderStepIndex(status: OrderStatus): number {
	return ORDER_PIPELINE_STEPS.indexOf(status);
}

export function formatCustomerDisplayName(
	order: Pick<AdminOrderDetail, 'customer' | 'userId'>,
): string {
	if (!order.customer) {
		return `Customer ${order.userId.slice(-6).toUpperCase()}`;
	}
	const fullName =
		`${order.customer.firstName} ${order.customer.lastName}`.trim();
	return fullName || order.customer.email;
}

export function formatShippingAddressLines(
	address?: OrderShippingAddress,
): string[] {
	if (!address) {
		return [];
	}
	const lines: string[] = [];
	if (address.address) {
		lines.push(address.address);
	}
	if (address.details) {
		lines.push(address.details);
	}
	const locality = [address.city, address.state, address.postalCode]
		.filter(Boolean)
		.join(', ');
	if (locality) {
		lines.push(locality);
	}
	if (address.country) {
		lines.push(address.country);
	}
	return lines;
}

export function isDateRangeValid(dateFrom?: string, dateTo?: string): boolean {
	if (!dateFrom || !dateTo) {
		return true;
	}
	const from = parseISO(dateFrom);
	const to = parseISO(dateTo);
	if (!isValid(from) || !isValid(to)) {
		return true;
	}
	return from.getTime() <= to.getTime();
}

export function filterOrdersByCriteria(
	orders: readonly AdminOrderDetail[],
	criteria: OrdersFilterCriteria,
): AdminOrderDetail[] {
	const searchNeedle = criteria.search?.trim().toLowerCase() ?? '';
	const customerNeedle = criteria.customer?.trim().toLowerCase() ?? '';
	const fromDate =
		criteria.dateFrom && isValid(parseISO(criteria.dateFrom))
			? startOfDay(parseISO(criteria.dateFrom))
			: null;
	const toDate =
		criteria.dateTo && isValid(parseISO(criteria.dateTo))
			? endOfDay(parseISO(criteria.dateTo))
			: null;

	return orders.filter((order) => {
		if (searchNeedle) {
			const idMatch = order.id.toLowerCase().includes(searchNeedle);
			const shortIdMatch = order.id
				.slice(-8)
				.toLowerCase()
				.includes(searchNeedle.replace(/^#/, ''));
			const trackingMatch = (order.trackingNumber ?? '')
				.toLowerCase()
				.includes(searchNeedle);
			const carrierMatch = (order.shippingCarrier ?? '')
				.toLowerCase()
				.includes(searchNeedle);
			const itemMatch = order.items.some((item) =>
				item.name.toLowerCase().includes(searchNeedle),
			);
			const customerInSearch =
				formatCustomerDisplayName(order)
					.toLowerCase()
					.includes(searchNeedle) ||
				(order.customer?.email ?? '')
					.toLowerCase()
					.includes(searchNeedle);
			if (
				!idMatch &&
				!shortIdMatch &&
				!trackingMatch &&
				!carrierMatch &&
				!itemMatch &&
				!customerInSearch
			) {
				return false;
			}
		}

		if (customerNeedle) {
			const fullName = formatCustomerDisplayName(order).toLowerCase();
			const email = (order.customer?.email ?? '').toLowerCase();
			const phone = (order.customer?.phone ?? '').toLowerCase();
			const userId = order.userId.toLowerCase();
			if (
				!fullName.includes(customerNeedle) &&
				!email.includes(customerNeedle) &&
				!phone.includes(customerNeedle) &&
				!userId.includes(customerNeedle)
			) {
				return false;
			}
		}

		if (fromDate || toDate) {
			const createdDate = parseISO(order.createdAt);
			if (!isValid(createdDate)) {
				return false;
			}
			if (fromDate && createdDate.getTime() < fromDate.getTime()) {
				return false;
			}
			if (toDate && createdDate.getTime() > toDate.getTime()) {
				return false;
			}
		}

		return true;
	});
}

export function computeOrderSummaryMetrics(
	orders: readonly AdminOrderDetail[],
	totalOverride?: number,
): OrderSummaryMetrics {
	let pendingCount = 0;
	let inFulfillmentCount = 0;
	let deliveredCount = 0;
	let cancelledCount = 0;
	let visibleRevenue = 0;

	for (const order of orders) {
		if (order.status === 'PENDING') {
			pendingCount += 1;
		} else if (
			order.status === 'CONFIRMED' ||
			order.status === 'PROCESSING' ||
			order.status === 'SHIPPED'
		) {
			inFulfillmentCount += 1;
		} else if (order.status === 'DELIVERED') {
			deliveredCount += 1;
		} else if (order.status === 'CANCELLED') {
			cancelledCount += 1;
		}

		if (order.status !== 'CANCELLED') {
			visibleRevenue += order.total;
		}
	}

	return {
		totalOrders: totalOverride ?? orders.length,
		pendingCount,
		inFulfillmentCount,
		deliveredCount,
		cancelledCount,
		visibleRevenue: Math.round(visibleRevenue * 100) / 100,
	};
}
