import { describe, expect, it } from 'vitest';
import {
	computeCategoryInventory,
	computeOrderStatusBreakdown,
	computeProductOverview,
	computeSalesStats,
	computeSalesTrend,
	filterOrdersByRange,
} from '@/lib/dashboard-analytics';
import type {
	AdminUserRecord,
	CategoryRecord,
	OrderRecord,
	ProductRecord,
} from '@/types/dashboard.types';

const REFERENCE_DATE = new Date('2026-12-01T12:00:00.000Z');

const MOCK_ORDERS: OrderRecord[] = [
	{
		id: '507f1f77bcf86cd799439001',
		userId: 'u1',
		customer: {
			id: 'u1',
			firstName: 'Ana',
			lastName: 'Lopez',
			email: 'ana@example.com',
		},
		items: [
			{
				productId: 'p1',
				name: 'Fender Stratocaster',
				price: 1200,
				quantity: 1,
				subtotal: 1200,
			},
		],
		subtotal: 1200,
		shippingCost: 0,
		total: 1200,
		status: 'DELIVERED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		createdAt: '2026-11-30T10:00:00.000Z',
		updatedAt: '2026-11-30T11:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439002',
		userId: 'u2',
		items: [
			{
				productId: 'p2',
				name: 'Yamaha P-145 Piano',
				price: 600,
				quantity: 1,
				subtotal: 600,
			},
		],
		subtotal: 600,
		shippingCost: 0,
		total: 600,
		status: 'PENDING',
		paymentMethod: 'CASH_ON_DELIVERY',
		paymentStatus: 'PENDING',
		createdAt: '2026-11-28T10:00:00.000Z',
		updatedAt: '2026-11-28T10:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439003',
		userId: 'u2',
		items: [
			{
				productId: 'p3',
				name: 'Shure SM7B',
				price: 400,
				quantity: 1,
				subtotal: 400,
			},
		],
		subtotal: 400,
		shippingCost: 0,
		total: 400,
		status: 'CANCELLED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'REFUNDED',
		createdAt: '2026-11-20T10:00:00.000Z',
		updatedAt: '2026-11-21T10:00:00.000Z',
	},
	{
		id: '507f1f77bcf86cd799439004',
		userId: 'u1',
		items: [
			{
				productId: 'p1',
				name: 'Fender Stratocaster',
				price: 1200,
				quantity: 1,
				subtotal: 1200,
			},
		],
		subtotal: 1200,
		shippingCost: 0,
		total: 1200,
		status: 'PROCESSING',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		createdAt: '2026-09-15T10:00:00.000Z',
		updatedAt: '2026-09-16T10:00:00.000Z',
	},
];

const MOCK_USERS: AdminUserRecord[] = [
	{
		id: 'u1',
		role: 'CLIENT',
		firstName: 'Ana',
		lastName: 'Lopez',
		email: 'ana@example.com',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-01T00:00:00.000Z',
	},
	{
		id: 'u2',
		role: 'CLIENT',
		firstName: 'Carlos',
		lastName: 'Ruiz',
		email: 'carlos@example.com',
		isActive: false,
		isEmailVerified: false,
		createdAt: '2026-10-02T00:00:00.000Z',
		updatedAt: '2026-10-02T00:00:00.000Z',
	},
	{
		id: 'admin-1',
		role: 'ADMIN',
		firstName: 'Admin',
		lastName: 'Root',
		email: 'admin@armoniq.com',
		isActive: true,
		isEmailVerified: true,
		createdAt: '2026-09-01T00:00:00.000Z',
		updatedAt: '2026-09-01T00:00:00.000Z',
	},
];

const MOCK_PRODUCTS: ProductRecord[] = [
	{
		id: 'p1',
		name: 'Fender Stratocaster',
		slug: 'fender-stratocaster',
		price: 1200,
		stock: 10,
		images: [],
		categoryId: 'cat-1',
		rating: 4.9,
		reviewCount: 14,
		isFeatured: true,
		isActive: true,
		createdAt: '2026-10-01T00:00:00.000Z',
		updatedAt: '2026-10-01T00:00:00.000Z',
	},
	{
		id: 'p2',
		name: 'Yamaha P-145 Piano',
		slug: 'yamaha-p145',
		price: 600,
		stock: 3,
		images: [],
		categoryId: 'cat-2',
		rating: 4.5,
		reviewCount: 6,
		isFeatured: false,
		isActive: true,
		createdAt: '2026-10-02T00:00:00.000Z',
		updatedAt: '2026-10-02T00:00:00.000Z',
	},
	{
		id: 'p3',
		name: 'Shure SM7B',
		slug: 'shure-sm7b',
		price: 400,
		stock: 0,
		images: [],
		categoryId: 'cat-1',
		rating: 0,
		reviewCount: 0,
		isFeatured: true,
		isActive: false,
		createdAt: '2026-10-03T00:00:00.000Z',
		updatedAt: '2026-10-03T00:00:00.000Z',
	},
];

const MOCK_CATEGORIES: CategoryRecord[] = [
	{
		id: 'cat-1',
		name: 'Guitars & Studio',
		slug: 'guitars-studio',
		isActive: true,
		createdAt: '2026-09-01T00:00:00.000Z',
		updatedAt: '2026-09-01T00:00:00.000Z',
	},
	{
		id: 'cat-2',
		name: 'Keyboards',
		slug: 'keyboards',
		isActive: true,
		createdAt: '2026-09-01T00:00:00.000Z',
		updatedAt: '2026-09-01T00:00:00.000Z',
	},
];

describe('dashboard-analytics pure calculations', () => {
	it('filters orders accurately by 7d, 30d, 90d, and all ranges', () => {
		expect(
			filterOrdersByRange(MOCK_ORDERS, '7d', REFERENCE_DATE),
		).toHaveLength(2);
		expect(
			filterOrdersByRange(MOCK_ORDERS, '30d', REFERENCE_DATE),
		).toHaveLength(3);
		expect(
			filterOrdersByRange(MOCK_ORDERS, '90d', REFERENCE_DATE),
		).toHaveLength(4);
		expect(
			filterOrdersByRange(MOCK_ORDERS, 'all', REFERENCE_DATE),
		).toHaveLength(4);
	});

	it('computes sales, fulfillment, and customer KPIs excluding cancelled orders from revenue', () => {
		const stats = computeSalesStats({
			orders: MOCK_ORDERS,
			totalOrdersMeta: 12,
			users: MOCK_USERS,
			totalUsersMeta: 3,
			range: 'all',
		});

		expect(stats.totalRevenue).toBe(3000);
		expect(stats.paidRevenue).toBe(2400);
		expect(stats.averageOrderValue).toBe(1000);
		expect(stats.totalOrders).toBe(12);
		expect(stats.pendingOrders).toBe(1);
		expect(stats.activeFulfillmentOrders).toBe(1);
		expect(stats.deliveredOrders).toBe(1);
		expect(stats.cancelledOrders).toBe(1);
		expect(stats.fulfillmentRate).toBeCloseTo(33.33, 1);
		expect(stats.totalCustomers).toBe(2);
		expect(stats.activeCustomers).toBe(1);
		expect(stats.verifiedCustomers).toBe(1);
	});

	it('computes order status breakdown and daily/monthly sales trends', () => {
		const breakdown = computeOrderStatusBreakdown(MOCK_ORDERS);
		expect(breakdown).toHaveLength(6);
		expect(
			breakdown.find((item) => item.status === 'DELIVERED')?.share,
		).toBe(25);

		const trend7d = computeSalesTrend(
			filterOrdersByRange(MOCK_ORDERS, '7d', REFERENCE_DATE),
			'7d',
			REFERENCE_DATE,
		);
		expect(trend7d).toHaveLength(7);
		expect(trend7d.reduce((sum, p) => sum + p.revenue, 0)).toBe(1800);

		const trendAll = computeSalesTrend(MOCK_ORDERS, 'all', REFERENCE_DATE);
		expect(trendAll.map((p) => p.key)).toEqual(['2026-09', '2026-11']);
		expect(trendAll[0]?.revenue).toBe(1200);
		expect(trendAll[1]?.revenue).toBe(1800);
	});

	it('computes product overview metrics and category inventory aggregation', () => {
		const overview = computeProductOverview(MOCK_PRODUCTS, 25);
		expect(overview.totalProducts).toBe(25);
		expect(overview.activeProducts).toBe(2);
		expect(overview.featuredProducts).toBe(2);
		expect(overview.inStockCount).toBe(1);
		expect(overview.lowStockCount).toBe(1);
		expect(overview.outOfStockCount).toBe(1);
		expect(overview.totalInventoryUnits).toBe(13);
		expect(overview.inventoryValue).toBe(13800);
		expect(overview.averageRating).toBe(4.7);
		expect(overview.lowStockProducts.map((p) => p.id)).toEqual(['p3', 'p2']);

		const categoryInv = computeCategoryInventory(
			MOCK_PRODUCTS,
			MOCK_CATEGORIES,
		);
		expect(categoryInv).toEqual([
			{
				categoryId: 'cat-1',
				categoryName: 'Guitars & Studio',
				productCount: 2,
				stockUnits: 10,
			},
			{
				categoryId: 'cat-2',
				categoryName: 'Keyboards',
				productCount: 1,
				stockUnits: 3,
			},
		]);
	});
});
