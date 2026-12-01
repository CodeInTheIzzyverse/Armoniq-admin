import {
	eachDayOfInterval,
	format,
	isValid,
	parseISO,
	startOfDay,
	subDays,
} from 'date-fns';
import type {
	AdminUserRecord,
	CategoryInventoryPoint,
	CategoryRecord,
	DashboardTimeRange,
	OrderRecord,
	OrderStatus,
	OrderStatusBreakdownItem,
	ProductOverviewSummary,
	ProductRecord,
	SalesStatsSummary,
	SalesTrendPoint,
} from '@/types/dashboard.types';

export const LOW_STOCK_THRESHOLD = 5;

export const ORDER_STATUS_META: Record<
	OrderStatus,
	{ label: string; color: string }
> = {
	PENDING: { label: 'Pending', color: '#f59e0b' },
	CONFIRMED: { label: 'Confirmed', color: '#3b82f6' },
	PROCESSING: { label: 'Processing', color: '#8b5cf6' },
	SHIPPED: { label: 'Shipped', color: '#06b6d4' },
	DELIVERED: { label: 'Delivered', color: '#10b981' },
	CANCELLED: { label: 'Cancelled', color: '#ef4444' },
};

const ORDERED_STATUSES: readonly OrderStatus[] = [
	'PENDING',
	'CONFIRMED',
	'PROCESSING',
	'SHIPPED',
	'DELIVERED',
	'CANCELLED',
];

function getRangeDays(range: DashboardTimeRange): number | null {
	switch (range) {
		case '7d':
			return 7;
		case '30d':
			return 30;
		case '90d':
			return 90;
		case 'all':
			return null;
	}
}

export function filterOrdersByRange(
	orders: readonly OrderRecord[],
	range: DashboardTimeRange,
	referenceDate: Date = new Date(),
): OrderRecord[] {
	const days = getRangeDays(range);
	if (days === null) {
		return [...orders];
	}

	const cutoff = startOfDay(subDays(referenceDate, days - 1)).getTime();
	return orders.filter((order) => {
		const parsed = parseISO(order.createdAt);
		return isValid(parsed) && parsed.getTime() >= cutoff;
	});
}

export function computeSalesStats(params: {
	orders: readonly OrderRecord[];
	totalOrdersMeta?: number;
	users: readonly AdminUserRecord[];
	totalUsersMeta?: number;
	range: DashboardTimeRange;
}): SalesStatsSummary {
	const { orders, totalOrdersMeta, users, totalUsersMeta, range } = params;

	const nonCancelled = orders.filter((order) => order.status !== 'CANCELLED');
	const totalRevenue = nonCancelled.reduce(
		(sum, order) => sum + (Number.isFinite(order.total) ? order.total : 0),
		0,
	);
	const paidRevenue = nonCancelled
		.filter((order) => order.paymentStatus === 'COMPLETED')
		.reduce(
			(sum, order) =>
				sum + (Number.isFinite(order.total) ? order.total : 0),
			0,
		);

	const averageOrderValue =
		nonCancelled.length > 0 ? totalRevenue / nonCancelled.length : 0;

	const pendingOrders = orders.filter(
		(order) => order.status === 'PENDING',
	).length;
	const activeFulfillmentOrders = orders.filter(
		(order) =>
			order.status === 'CONFIRMED' ||
			order.status === 'PROCESSING' ||
			order.status === 'SHIPPED',
	).length;
	const deliveredOrders = orders.filter(
		(order) => order.status === 'DELIVERED',
	).length;
	const cancelledOrders = orders.filter(
		(order) => order.status === 'CANCELLED',
	).length;

	const fulfillmentRate =
		nonCancelled.length > 0
			? (deliveredOrders / nonCancelled.length) * 100
			: 0;

	const customers = users.filter((user) => user.role === 'CLIENT');
	const activeCustomers = customers.filter((user) => user.isActive).length;
	const verifiedCustomers = customers.filter(
		(user) => user.isEmailVerified,
	).length;

	const totalOrders =
		range === 'all' && typeof totalOrdersMeta === 'number'
			? Math.max(totalOrdersMeta, orders.length)
			: orders.length;

	const totalCustomers =
		typeof totalUsersMeta === 'number' && users.length === 0
			? totalUsersMeta
			: customers.length;

	return {
		totalRevenue,
		paidRevenue,
		averageOrderValue,
		totalOrders,
		ordersInRange: orders.length,
		pendingOrders,
		activeFulfillmentOrders,
		deliveredOrders,
		cancelledOrders,
		fulfillmentRate,
		totalCustomers,
		activeCustomers,
		verifiedCustomers,
	};
}

export function computeOrderStatusBreakdown(
	orders: readonly OrderRecord[],
): OrderStatusBreakdownItem[] {
	const counts = new Map<OrderStatus, number>();
	for (const status of ORDERED_STATUSES) {
		counts.set(status, 0);
	}

	for (const order of orders) {
		counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
	}

	const total = orders.length;
	return ORDERED_STATUSES.map((status) => {
		const count = counts.get(status) ?? 0;
		const meta = ORDER_STATUS_META[status];
		return {
			status,
			label: meta.label,
			count,
			share: total > 0 ? (count / total) * 100 : 0,
			color: meta.color,
		};
	});
}

export function computeSalesTrend(
	orders: readonly OrderRecord[],
	range: DashboardTimeRange,
	referenceDate: Date = new Date(),
): SalesTrendPoint[] {
	const nonCancelled = orders.filter((order) => order.status !== 'CANCELLED');

	if (range === '7d' || range === '30d') {
		const days = range === '7d' ? 7 : 30;
		const interval = eachDayOfInterval({
			start: startOfDay(subDays(referenceDate, days - 1)),
			end: startOfDay(referenceDate),
		});

		const buckets = new Map<string, SalesTrendPoint>();
		for (const day of interval) {
			const key = format(day, 'yyyy-MM-dd');
			buckets.set(key, {
				key,
				label: format(day, range === '7d' ? 'EEE d' : 'MMM d'),
				revenue: 0,
				orders: 0,
			});
		}

		for (const order of nonCancelled) {
			const parsed = parseISO(order.createdAt);
			if (!isValid(parsed)) {
				continue;
			}
			const key = format(parsed, 'yyyy-MM-dd');
			const bucket = buckets.get(key);
			if (bucket) {
				bucket.revenue += Number.isFinite(order.total)
					? order.total
					: 0;
				bucket.orders += 1;
			}
		}

		return Array.from(buckets.values());
	}

	// Group by month for 90d and all-time views so charts remain legible
	const monthBuckets = new Map<string, SalesTrendPoint>();

	for (const order of nonCancelled) {
		const parsed = parseISO(order.createdAt);
		if (!isValid(parsed)) {
			continue;
		}
		const key = format(parsed, 'yyyy-MM');
		const existing = monthBuckets.get(key);
		if (existing) {
			existing.revenue += Number.isFinite(order.total) ? order.total : 0;
			existing.orders += 1;
		} else {
			monthBuckets.set(key, {
				key,
				label: format(parsed, 'MMM yyyy'),
				revenue: Number.isFinite(order.total) ? order.total : 0,
				orders: 1,
			});
		}
	}

	return Array.from(monthBuckets.values()).sort((a, b) =>
		a.key.localeCompare(b.key),
	);
}

export function computeProductOverview(
	products: readonly ProductRecord[],
	totalProductsMeta?: number,
): ProductOverviewSummary {
	const activeProducts = products.filter((p) => p.isActive).length;
	const featuredItems = products.filter((p) => p.isFeatured);
	const outOfStockProducts = products.filter((p) => p.stock <= 0);
	const lowStockProducts = products
		.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD)
		.sort((a, b) => a.stock - b.stock);
	const inStockCount = products.filter(
		(p) => p.stock > LOW_STOCK_THRESHOLD,
	).length;

	const totalInventoryUnits = products.reduce(
		(sum, p) => sum + Math.max(0, p.stock),
		0,
	);
	const inventoryValue = products.reduce(
		(sum, p) => sum + Math.max(0, p.stock) * Math.max(0, p.price),
		0,
	);

	const ratedProducts = products.filter((p) => p.reviewCount > 0 || p.rating > 0);
	const averageRating =
		ratedProducts.length > 0
			? ratedProducts.reduce((sum, p) => sum + p.rating, 0) /
				ratedProducts.length
			: 0;

	const combinedAlerts = [...outOfStockProducts, ...lowStockProducts].slice(
		0,
		6,
	);

	return {
		totalProducts:
			typeof totalProductsMeta === 'number'
				? Math.max(totalProductsMeta, products.length)
				: products.length,
		activeProducts,
		featuredProducts: featuredItems.length,
		inStockCount,
		lowStockCount: lowStockProducts.length,
		outOfStockCount: outOfStockProducts.length,
		totalInventoryUnits,
		inventoryValue,
		averageRating,
		lowStockProducts: combinedAlerts,
		featuredItems: featuredItems.slice(0, 4),
	};
}

export function computeCategoryInventory(
	products: readonly ProductRecord[],
	categories: readonly CategoryRecord[],
): CategoryInventoryPoint[] {
	const categoryMap = new Map<string, string>();
	for (const category of categories) {
		categoryMap.set(category.id, category.name);
	}

	const stats = new Map<string, CategoryInventoryPoint>();

	for (const product of products) {
		const categoryId = product.categoryId || 'uncategorized';
		const categoryName =
			categoryMap.get(categoryId) ?? 'Other Instruments';
		const existing = stats.get(categoryId);

		if (existing) {
			existing.productCount += 1;
			existing.stockUnits += Math.max(0, product.stock);
		} else {
			stats.set(categoryId, {
				categoryId,
				categoryName,
				productCount: 1,
				stockUnits: Math.max(0, product.stock),
			});
		}
	}

	return Array.from(stats.values())
		.sort((a, b) => b.productCount - a.productCount)
		.slice(0, 7);
}
