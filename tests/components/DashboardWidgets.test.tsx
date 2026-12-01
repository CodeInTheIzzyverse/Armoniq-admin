import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DashboardCharts } from '@/components/Feature/Dashboard/DashboardCharts/DashboardCharts';
import { OrderOverview } from '@/components/Feature/Dashboard/OrderOverview/OrderOverview';
import { ProductOverview } from '@/components/Feature/Dashboard/ProductOverview/ProductOverview';
import { SalesStatsGrid } from '@/components/Feature/Dashboard/SalesStatsGrid/SalesStatsGrid';
import { StatCard } from '@/components/Feature/Dashboard/StatCard/StatCard';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner/LoadingSpinner';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	OrderRecord,
	OrderStatusBreakdownItem,
	ProductOverviewSummary,
	SalesStatsSummary,
} from '@/types/dashboard.types';

const SAMPLE_STATS: SalesStatsSummary = {
	totalRevenue: 4850,
	paidRevenue: 3200,
	averageOrderValue: 970,
	totalOrders: 5,
	ordersInRange: 5,
	pendingOrders: 1,
	activeFulfillmentOrders: 2,
	deliveredOrders: 2,
	cancelledOrders: 0,
	fulfillmentRate: 40,
	totalCustomers: 18,
	activeCustomers: 16,
	verifiedCustomers: 14,
};

const SAMPLE_BREAKDOWN: OrderStatusBreakdownItem[] = [
	{
		status: 'DELIVERED',
		label: 'Delivered',
		count: 2,
		share: 100,
		color: '#10b981',
	},
];

const SAMPLE_ORDERS: OrderRecord[] = [
	{
		id: '507f1f77bcf86cd799439077',
		userId: 'u1',
		customer: {
			id: 'u1',
			firstName: 'Sofia',
			lastName: 'Gomez',
			email: 'sofia@armoniq.com',
		},
		items: [
			{
				productId: 'p1',
				name: 'Gibson Les Paul',
				price: 2200,
				quantity: 1,
				subtotal: 2200,
			},
		],
		subtotal: 2200,
		shippingCost: 0,
		total: 2200,
		status: 'DELIVERED',
		paymentMethod: 'WOMPI',
		paymentStatus: 'COMPLETED',
		createdAt: '2026-11-29T12:00:00.000Z',
		updatedAt: '2026-11-29T12:00:00.000Z',
	},
];

const SAMPLE_PRODUCT_OVERVIEW: ProductOverviewSummary = {
	totalProducts: 12,
	activeProducts: 11,
	featuredProducts: 3,
	inStockCount: 9,
	lowStockCount: 2,
	outOfStockCount: 1,
	totalInventoryUnits: 84,
	inventoryValue: 42500,
	averageRating: 4.8,
	lowStockProducts: [
		{
			id: 'p-low',
			name: 'Roland FP-30X',
			slug: 'roland-fp-30x',
			price: 799,
			stock: 2,
			images: [],
			categoryId: 'cat-2',
			rating: 4.9,
			reviewCount: 10,
			isFeatured: true,
			isActive: true,
			createdAt: '2026-10-01T00:00:00.000Z',
			updatedAt: '2026-10-01T00:00:00.000Z',
		},
		{
			id: 'p-out',
			name: 'Shure SM58',
			slug: 'shure-sm58',
			price: 99,
			stock: 0,
			images: [],
			categoryId: 'cat-1',
			rating: 4.7,
			reviewCount: 5,
			isFeatured: false,
			isActive: true,
			createdAt: '2026-10-01T00:00:00.000Z',
			updatedAt: '2026-10-01T00:00:00.000Z',
		},
	],
	featuredItems: [
		{
			id: 'p-low',
			name: 'Roland FP-30X',
			slug: 'roland-fp-30x',
			price: 799,
			stock: 2,
			images: [],
			categoryId: 'cat-2',
			rating: 4.9,
			reviewCount: 10,
			isFeatured: true,
			isActive: true,
			createdAt: '2026-10-01T00:00:00.000Z',
			updatedAt: '2026-10-01T00:00:00.000Z',
		},
	],
};

describe('Dashboard UI Primitives & Widgets', () => {
	it('renders LoadingSpinner, StatusBadge, and WidgetState variants', async () => {
		const user = userEvent.setup();
		const onRetry = vi.fn();

		render(
			<>
				<LoadingSpinner label="Syncing metrics" size="sm" />
				<StatusBadge label="DELIVERED" tone="success" />
				<WidgetSkeleton variant="chart" label="Loading chart" />
				<WidgetSkeleton variant="list" label="Loading list" />
				<WidgetError
					title="API error"
					message="Network timeout"
					onRetry={onRetry}
				/>
				<WidgetEmpty
					title="Nothing here"
					description="Create a record"
					actionLabel="Add Item"
					actionHref="/products/new"
				/>
				<StatCard
					label="Revenue"
					value="$0"
					helper="Loading"
					icon={<span>$</span>}
					loading
				/>
			</>,
		);

		expect(
			screen.getByRole('progressbar', { name: 'Syncing metrics' }),
		).toBeInTheDocument();
		expect(screen.getByText('DELIVERED')).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: 'Add Item' }),
		).toHaveAttribute('href', '/products/new');

		await user.click(screen.getByRole('button', { name: /Retry/i }));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});

	it('renders SalesStatsGrid in loaded and combined error states', async () => {
		const user = userEvent.setup();
		const retryOrders = vi.fn();
		const retryUsers = vi.fn();

		const { rerender } = render(
			<SalesStatsGrid
				stats={SAMPLE_STATS}
				ordersLoading={false}
				usersLoading={false}
				ordersError={false}
				usersError={false}
				onRetryOrders={retryOrders}
				onRetryUsers={retryUsers}
			/>,
		);

		expect(screen.getByText('$4,850.00')).toBeInTheDocument();
		expect(screen.getByText('18')).toBeInTheDocument();

		// Partial orders error state
		rerender(
			<SalesStatsGrid
				stats={SAMPLE_STATS}
				ordersLoading={false}
				usersLoading={false}
				ordersError
				usersError={false}
				onRetryOrders={retryOrders}
				onRetryUsers={retryUsers}
			/>,
		);
		expect(screen.getByText('Orders unavailable')).toBeInTheDocument();

		// Partial users error state
		rerender(
			<SalesStatsGrid
				stats={SAMPLE_STATS}
				ordersLoading={false}
				usersLoading={false}
				ordersError={false}
				usersError
				onRetryOrders={retryOrders}
				onRetryUsers={retryUsers}
			/>,
		);
		expect(
			screen.getByText('User directory unavailable'),
		).toBeInTheDocument();

		rerender(
			<SalesStatsGrid
				stats={SAMPLE_STATS}
				ordersLoading={false}
				usersLoading={false}
				ordersError
				usersError
				onRetryOrders={retryOrders}
				onRetryUsers={retryUsers}
			/>,
		);

		await user.click(screen.getByRole('button', { name: /Retry/i }));
		expect(retryOrders).toHaveBeenCalledTimes(1);
		expect(retryUsers).toHaveBeenCalledTimes(1);
	});

	it('renders OrderOverview table semantics plus all order/payment tones, empty, and error states', () => {
		const multiStatusOrders: OrderRecord[] = [
			...SAMPLE_ORDERS,
			{
				...SAMPLE_ORDERS[0]!,
				id: 'ord-pending',
				customer: undefined,
				status: 'PENDING',
				paymentStatus: 'PENDING',
			},
			{
				...SAMPLE_ORDERS[0]!,
				id: 'ord-proc',
				status: 'PROCESSING',
				paymentStatus: 'FAILED',
			},
			{
				...SAMPLE_ORDERS[0]!,
				id: 'ord-ship',
				status: 'SHIPPED',
				paymentStatus: 'REFUNDED',
			},
			{
				...SAMPLE_ORDERS[0]!,
				id: 'ord-cancel',
				status: 'CANCELLED',
				paymentStatus: 'REFUNDED',
			},
		];

		const { rerender } = render(
			<OrderOverview
				orders={multiStatusOrders}
				statusBreakdown={SAMPLE_BREAKDOWN}
				isLoading={false}
				isError={false}
				onRetry={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole('region', { name: /Recent customer orders/i }),
		).toHaveAttribute('tabindex', '0');
		expect(screen.getByText('#99439077')).toBeInTheDocument();
		expect(screen.getAllByText('Sofia Gomez').length).toBeGreaterThan(0);
		expect(screen.getByText('Guest Customer')).toBeInTheDocument();

		rerender(
			<OrderOverview
				orders={[]}
				statusBreakdown={[]}
				isLoading={false}
				isError={false}
				onRetry={vi.fn()}
			/>,
		);
		expect(screen.getByText(/No orders recorded yet/i)).toBeInTheDocument();

		rerender(
			<OrderOverview
				orders={[]}
				statusBreakdown={[]}
				isLoading={false}
				isError
				onRetry={vi.fn()}
			/>,
		);
		expect(
			screen.getByText(/Unable to load recent orders/i),
		).toBeInTheDocument();
	});

	it('renders ProductOverview metrics, replenishment alerts, healthy state, and empty state', () => {
		const { rerender } = render(
			<ProductOverview
				overview={SAMPLE_PRODUCT_OVERVIEW}
				isLoading={false}
				isError={false}
				onRetry={vi.fn()}
			/>,
		);

		expect(screen.getByText('12')).toBeInTheDocument();
		expect(screen.getAllByText('Roland FP-30X').length).toBeGreaterThan(0);
		expect(screen.getByText('Out of stock')).toBeInTheDocument();
		expect(screen.getByText('2 left')).toBeInTheDocument();

		rerender(
			<ProductOverview
				overview={{
					...SAMPLE_PRODUCT_OVERVIEW,
					lowStockCount: 0,
					outOfStockCount: 0,
					lowStockProducts: [],
				}}
				isLoading={false}
				isError={false}
				onRetry={vi.fn()}
			/>,
		);
		expect(screen.getByText('All Healthy')).toBeInTheDocument();

		rerender(
			<ProductOverview
				overview={{
					...SAMPLE_PRODUCT_OVERVIEW,
					totalProducts: 0,
					lowStockProducts: [],
					featuredItems: [],
				}}
				isLoading={false}
				isError={false}
				onRetry={vi.fn()}
			/>,
		);
		expect(screen.getByText(/Your catalog is empty/i)).toBeInTheDocument();
	});

	it('renders DashboardCharts loading, error, empty, and populated states', () => {
		const { rerender } = render(
			<DashboardCharts
				salesTrend={[]}
				orderStatusBreakdown={[]}
				categoryInventory={[]}
				ordersLoading
				ordersError={false}
				onRetryOrders={vi.fn()}
				productsLoading
				productsError={false}
				onRetryProducts={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole('status', { name: /Loading revenue chart/i }),
		).toBeInTheDocument();

		rerender(
			<DashboardCharts
				salesTrend={[]}
				orderStatusBreakdown={[]}
				categoryInventory={[]}
				ordersLoading={false}
				ordersError={false}
				onRetryOrders={vi.fn()}
				productsLoading={false}
				productsError={false}
				onRetryProducts={vi.fn()}
			/>,
		);

		expect(
			screen.getByText(/No sales data in this period/i),
		).toBeInTheDocument();
		expect(
			screen.getByText(/No products in catalog yet/i),
		).toBeInTheDocument();

		rerender(
			<DashboardCharts
				salesTrend={[
					{
						key: '2026-11-30',
						label: 'Nov 30',
						revenue: 1200,
						orders: 1,
					},
				]}
				orderStatusBreakdown={SAMPLE_BREAKDOWN}
				categoryInventory={[
					{
						categoryId: 'cat-1',
						categoryName: 'Guitars',
						productCount: 4,
						stockUnits: 20,
					},
				]}
				ordersLoading={false}
				ordersError={false}
				onRetryOrders={vi.fn()}
				productsLoading={false}
				productsError={false}
				onRetryProducts={vi.fn()}
			/>,
		);

		expect(
			screen.getByRole('img', { name: /Revenue trend chart/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: /Order status donut chart/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: /Category inventory bar chart/i }),
		).toBeInTheDocument();
	});
});
