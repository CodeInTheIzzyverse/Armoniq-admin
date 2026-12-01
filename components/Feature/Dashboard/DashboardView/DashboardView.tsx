'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ADMIN_NAV_GROUPS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useDashboardData } from '@/hooks/useDashboardData';
import { usePermissions } from '@/hooks/usePermissions';
import { NavIcon } from '@/components/UI/NavIcon/NavIcon';
import { DashboardCharts } from '@/components/Feature/Dashboard/DashboardCharts/DashboardCharts';
import { DashboardToolbar } from '@/components/Feature/Dashboard/DashboardToolbar/DashboardToolbar';
import { OrderOverview } from '@/components/Feature/Dashboard/OrderOverview/OrderOverview';
import { ProductOverview } from '@/components/Feature/Dashboard/ProductOverview/ProductOverview';
import { SalesStatsGrid } from '@/components/Feature/Dashboard/SalesStatsGrid/SalesStatsGrid';
import type { DashboardTimeRange } from '@/types/dashboard.types';
import './DashboardView.scss';

export function DashboardView() {
	const [range, setRange] = useState<DashboardTimeRange>('30d');
	const { user } = useAuth();
	const { can, permissions } = usePermissions();

	const {
		ordersQuery,
		productsQuery,
		usersQuery,
		salesStats,
		orderStatusBreakdown,
		salesTrend,
		productOverview,
		categoryInventory,
		recentOrders,
		isRefreshing,
		lastUpdatedAt,
		refetchAll,
	} = useDashboardData(range);

	const quickModules = ADMIN_NAV_GROUPS.flatMap((group) => group.items).filter(
		(item) =>
			item.id !== 'dashboard' &&
			(!item.requiredPermission || can(item.requiredPermission)),
	);

	return (
		<div className="dashboard-view animate-fade-up">
			<DashboardToolbar
				firstName={user?.firstName}
				role={user?.role}
				permissionCount={permissions.length}
				range={range}
				onRangeChange={setRange}
				onRefresh={() => void refetchAll()}
				isRefreshing={isRefreshing}
				lastUpdatedAt={lastUpdatedAt}
			/>

			<SalesStatsGrid
				stats={salesStats}
				ordersLoading={ordersQuery.isLoading}
				usersLoading={usersQuery.isLoading}
				ordersError={ordersQuery.isError}
				usersError={usersQuery.isError}
				onRetryOrders={() => void ordersQuery.refetch()}
				onRetryUsers={() => void usersQuery.refetch()}
			/>

			<DashboardCharts
				salesTrend={salesTrend}
				orderStatusBreakdown={orderStatusBreakdown}
				categoryInventory={categoryInventory}
				ordersLoading={ordersQuery.isLoading}
				ordersError={ordersQuery.isError}
				onRetryOrders={() => void ordersQuery.refetch()}
				productsLoading={productsQuery.isLoading}
				productsError={productsQuery.isError}
				onRetryProducts={() => void productsQuery.refetch()}
			/>

			<div className="dashboard-overview-split">
				<OrderOverview
					orders={recentOrders}
					statusBreakdown={orderStatusBreakdown}
					isLoading={ordersQuery.isLoading}
					isError={ordersQuery.isError}
					onRetry={() => void ordersQuery.refetch()}
				/>

				<ProductOverview
					overview={productOverview}
					isLoading={productsQuery.isLoading}
					isError={productsQuery.isError}
					onRetry={() => void productsQuery.refetch()}
				/>
			</div>

			{quickModules.length > 0 && (
				<section
					className="dashboard-modules"
					aria-labelledby="modules-heading"
				>
					<div className="dashboard-modules__header">
						<h2 id="modules-heading">Administration Modules</h2>
						<p className="text-muted">
							Direct access to every operational section of Armoniq
						</p>
					</div>

					<ul className="dashboard-modules__grid">
						{quickModules.map((item) => (
							<li key={item.id}>
								<Link
									href={item.href}
									className="module-card-link"
								>
									<article className="module-card">
										<header className="module-card__top">
											<span className="module-card__icon">
												<NavIcon
													name={item.icon}
													size={20}
												/>
											</span>
											<ArrowUpRight
												size={18}
												className="module-card__arrow"
												aria-hidden="true"
											/>
										</header>
										<h3 className="module-card__title">
											{item.label}
										</h3>
										{item.description && (
											<p className="module-card__desc">
												{item.description}
											</p>
										)}
									</article>
								</Link>
							</li>
						))}
					</ul>
				</section>
			)}
		</div>
	);
}
