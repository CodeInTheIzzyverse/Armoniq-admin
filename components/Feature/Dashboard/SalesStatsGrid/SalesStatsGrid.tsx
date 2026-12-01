'use client';

import type { ReactNode } from 'react';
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
import type { StatusTone } from '@/components/UI/StatusBadge/StatusBadge';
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

interface StatCardDescriptor {
	id: string;
	label: string;
	value: string;
	helper: string;
	icon: ReactNode;
	accent: 'brand' | 'info' | 'success' | 'warning';
	badgeLabel: string;
	badgeTone: StatusTone;
	loading: boolean;
}

function buildOrderCards(
	stats: SalesStatsSummary,
	hasError: boolean,
	loading: boolean,
): StatCardDescriptor[] {
	if (hasError) {
		return [
			{
				id: 'revenue',
				label: 'Gross Revenue',
				value: '—',
				helper: 'Orders unavailable',
				icon: <CircleDollarSign size={20} />,
				accent: 'brand',
				badgeLabel: 'Error',
				badgeTone: 'danger',
				loading,
			},
			{
				id: 'orders',
				label: 'Total Orders',
				value: '—',
				helper: 'Retry to load orders',
				icon: <ShoppingBag size={20} />,
				accent: 'info',
				badgeLabel: 'Unavailable',
				badgeTone: 'danger',
				loading,
			},
			{
				id: 'aov',
				label: 'Average Order Value',
				value: '—',
				helper: 'Awaiting order stream',
				icon: <TrendingUp size={20} />,
				accent: 'success',
				badgeLabel: 'Error',
				badgeTone: 'danger',
				loading,
			},
		];
	}

	return [
		{
			id: 'revenue',
			label: 'Gross Revenue',
			value: formatCurrency(stats.totalRevenue),
			helper: `Paid: ${formatCurrency(stats.paidRevenue)}`,
			icon: <CircleDollarSign size={20} />,
			accent: 'brand',
			badgeLabel: `${stats.deliveredOrders} delivered`,
			badgeTone: 'success',
			loading,
		},
		{
			id: 'orders',
			label: 'Total Orders',
			value: formatNumber(stats.totalOrders),
			helper: `${stats.pendingOrders} pending · ${stats.activeFulfillmentOrders} in progress`,
			icon: <ShoppingBag size={20} />,
			accent: 'info',
			badgeLabel: `${formatPercent(stats.fulfillmentRate)} fulfilled`,
			badgeTone: 'info',
			loading,
		},
		{
			id: 'aov',
			label: 'Average Order Value',
			value: formatCurrency(stats.averageOrderValue),
			helper: `${stats.cancelledOrders} cancelled orders excluded`,
			icon: <TrendingUp size={20} />,
			accent: 'success',
			badgeLabel: `${stats.ordersInRange} in period`,
			badgeTone: 'accent',
			loading,
		},
	];
}

function buildCustomersCard(
	stats: SalesStatsSummary,
	hasError: boolean,
	loading: boolean,
): StatCardDescriptor {
	if (hasError) {
		return {
			id: 'customers',
			label: 'Registered Customers',
			value: '—',
			helper: 'User directory unavailable',
			icon: <Users size={20} />,
			accent: 'warning',
			badgeLabel: 'Unavailable',
			badgeTone: 'danger',
			loading,
		};
	}

	return {
		id: 'customers',
		label: 'Registered Customers',
		value: formatNumber(stats.totalCustomers),
		helper: `${stats.verifiedCustomers} verified emails`,
		icon: <Users size={20} />,
		accent: 'warning',
		badgeLabel: `${stats.activeCustomers} active`,
		badgeTone: 'warning',
		loading,
	};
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

	const cards = [
		...buildOrderCards(stats, ordersError, ordersLoading),
		buildCustomersCard(stats, usersError, usersLoading),
	];

	return (
		<section
			className="sales-stats-section"
			aria-label="Sales and customer statistics"
		>
			<div className="sales-stats-grid">
				{cards.map((card) => (
					<StatCard
						key={card.id}
						label={card.label}
						value={card.value}
						helper={card.helper}
						icon={card.icon}
						accent={card.accent}
						badgeLabel={card.badgeLabel}
						badgeTone={card.badgeTone}
						loading={card.loading}
					/>
				))}
			</div>
		</section>
	);
}
