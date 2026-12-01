'use client';

import {
	CircleDollarSign,
	ShoppingBag,
	TrendingUp,
	Users,
} from 'lucide-react';
import {
	formatCurrency,
	formatNumber,
	formatPercent,
} from '@/lib/formatters';
import { StatCard } from '@/components/Feature/Dashboard/StatCard/StatCard';
import { WidgetError } from '@/components/UI/WidgetState/WidgetState';
import type { SalesStatsSummary } from '@/types/dashboard.types';
import './SalesStatsGrid.scss';

export interface SalesStatsGridProps {
	stats: SalesStatsSummary;
	ordersLoading: boolean;
	usersLoading: boolean;
	ordersError: boolean;
	usersError: boolean;
	onRetryOrders: () => void;
	onRetryUsers: () => void;
}

export function SalesStatsGrid({
	stats,
	ordersLoading,
	usersLoading,
	ordersError,
	usersError,
	onRetryOrders,
	onRetryUsers,
}: SalesStatsGridProps) {
	if (ordersError && usersError) {
		return (
			<section
				className="sales-stats-section"
				aria-label="Sales and customer statistics"
			>
				<WidgetError
					title="Unable to load sales & customer metrics"
					message="Could not retrieve orders or user counts from the API."
					onRetry={() => {
						onRetryOrders();
						onRetryUsers();
					}}
				/>
			</section>
		);
	}

	return (
		<section
			className="sales-stats-section"
			aria-label="Sales and customer statistics"
		>
			<div className="sales-stats-grid">
				<StatCard
					label="Gross Revenue"
					value={
						ordersError ? '—' : formatCurrency(stats.totalRevenue)
					}
					helper={
						ordersError
							? 'Orders unavailable'
							: `Paid: ${formatCurrency(stats.paidRevenue)}`
					}
					icon={<CircleDollarSign size={20} />}
					accent="brand"
					badgeLabel={
						ordersError
							? 'Error'
							: `${stats.deliveredOrders} delivered`
					}
					badgeTone={ordersError ? 'danger' : 'success'}
					loading={ordersLoading}
				/>

				<StatCard
					label="Total Orders"
					value={ordersError ? '—' : formatNumber(stats.totalOrders)}
					helper={
						ordersError
							? 'Retry to load orders'
							: `${stats.pendingOrders} pending · ${stats.activeFulfillmentOrders} in progress`
					}
					icon={<ShoppingBag size={20} />}
					accent="info"
					badgeLabel={
						ordersError
							? 'Unavailable'
							: `${formatPercent(stats.fulfillmentRate)} fulfilled`
					}
					badgeTone={ordersError ? 'danger' : 'info'}
					loading={ordersLoading}
				/>

				<StatCard
					label="Average Order Value"
					value={
						ordersError
							? '—'
							: formatCurrency(stats.averageOrderValue)
					}
					helper={
						ordersError
							? 'Awaiting order stream'
							: `${stats.cancelledOrders} cancelled orders excluded`
					}
					icon={<TrendingUp size={20} />}
					accent="success"
					badgeLabel={
						ordersError
							? 'Error'
							: `${stats.ordersInRange} in period`
					}
					badgeTone={ordersError ? 'danger' : 'accent'}
					loading={ordersLoading}
				/>

				<StatCard
					label="Registered Customers"
					value={
						usersError ? '—' : formatNumber(stats.totalCustomers)
					}
					helper={
						usersError
							? 'User directory unavailable'
							: `${stats.verifiedCustomers} verified emails`
					}
					icon={<Users size={20} />}
					accent="warning"
					badgeLabel={
						usersError
							? 'Unavailable'
							: `${stats.activeCustomers} active`
					}
					badgeTone={usersError ? 'danger' : 'warning'}
					loading={usersLoading}
				/>
			</div>
		</section>
	);
}
