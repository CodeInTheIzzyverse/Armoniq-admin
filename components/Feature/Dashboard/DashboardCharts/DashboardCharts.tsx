'use client';

import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
	formatCompactCurrency,
	formatCurrency,
	formatNumber,
	formatPercent,
} from '@/lib/formatters';
import { DashboardWidget } from '@/components/Feature/Dashboard/DashboardWidget/DashboardWidget';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	CategoryInventoryPoint,
	OrderStatusBreakdownItem,
	SalesTrendPoint,
} from '@/types/dashboard.types';
import './DashboardCharts.scss';

export interface DashboardChartsProps {
	salesTrend: readonly SalesTrendPoint[];
	orderStatusBreakdown: readonly OrderStatusBreakdownItem[];
	categoryInventory: readonly CategoryInventoryPoint[];
	ordersLoading: boolean;
	ordersError: boolean;
	onRetryOrders: () => void;
	productsLoading: boolean;
	productsError: boolean;
	onRetryProducts: () => void;
}

export function DashboardCharts({
	salesTrend,
	orderStatusBreakdown,
	categoryInventory,
	ordersLoading,
	ordersError,
	onRetryOrders,
	productsLoading,
	productsError,
	onRetryProducts,
}: DashboardChartsProps) {
	const hasSalesActivity = salesTrend.some(
		(point) => point.revenue > 0 || point.orders > 0,
	);
	const activeStatuses = orderStatusBreakdown.filter((item) => item.count > 0);
	const totalOrdersCount = orderStatusBreakdown.reduce(
		(sum, item) => sum + item.count,
		0,
	);

	return (
		<section
			className="dashboard-charts"
			aria-label="Sales, orders, and inventory charts"
		>
			<div className="dashboard-charts__row dashboard-charts__row--primary">
				<DashboardWidget
					title="Revenue & Order Trend"
					subtitle="Non-cancelled revenue aggregated across the selected time window"
					headingId="chart-revenue-heading"
					actionLabel="View Orders"
					actionHref={APP_ROUTES.ORDERS}
				>
					{ordersLoading ? (
						<WidgetSkeleton
							variant="chart"
							label="Loading revenue chart"
						/>
					) : ordersError ? (
						<WidgetError
							title="Unable to load revenue trend"
							message="Order history could not be fetched for trend analysis."
							onRetry={onRetryOrders}
						/>
					) : !hasSalesActivity ? (
						<WidgetEmpty
							title="No sales data in this period"
							description="Switch to a wider time range or wait for new customer orders to populate the revenue chart."
							icon={<TrendingUp size={22} />}
							actionLabel="Open Orders"
							actionHref={APP_ROUTES.ORDERS}
						/>
					) : (
						<div
							className="dashboard-chart-canvas"
							role="img"
							aria-label={`Revenue trend chart with ${salesTrend.length} data points`}
						>
							<ResponsiveContainer width="100%" height={270}>
								<AreaChart
									data={[...salesTrend]}
									margin={{
										top: 10,
										right: 12,
										left: 0,
										bottom: 0,
									}}
								>
									<defs>
										<linearGradient
											id="armoniqRevenueFill"
											x1="0"
											y1="0"
											x2="0"
											y2="1"
										>
											<stop
												offset="5%"
												stopColor="#6366f1"
												stopOpacity={0.38}
											/>
											<stop
												offset="95%"
												stopColor="#7c3aed"
												stopOpacity={0.02}
											/>
										</linearGradient>
									</defs>
									<CartesianGrid
										strokeDasharray="3 3"
										stroke="var(--border-subtle)"
										vertical={false}
									/>
									<XAxis
										dataKey="label"
										tick={{
											fill: 'var(--text-muted)',
											fontSize: 12,
										}}
										axisLine={false}
										tickLine={false}
									/>
									<YAxis
										tickFormatter={(val: number) =>
											formatCompactCurrency(val)
										}
										tick={{
											fill: 'var(--text-muted)',
											fontSize: 12,
										}}
										axisLine={false}
										tickLine={false}
										width={68}
									/>
									<Tooltip
										formatter={(
											value: unknown,
											name: unknown,
										) => {
											const numeric = Number(value ?? 0);
											if (name === 'revenue') {
												return [
													formatCurrency(numeric),
													'Revenue',
												];
											}
											return [
												formatNumber(numeric),
												'Orders',
											];
										}}
										contentStyle={{
											backgroundColor:
												'var(--surface-elevated)',
											border: '1px solid var(--border-strong)',
											borderRadius: '0.75rem',
											color: 'var(--text-primary)',
											fontSize: '0.82rem',
										}}
									/>
									<Area
										type="monotone"
										dataKey="revenue"
										name="revenue"
										stroke="#6366f1"
										strokeWidth={2.5}
										fill="url(#armoniqRevenueFill)"
										activeDot={{ r: 5, fill: '#7c3aed' }}
									/>
								</AreaChart>
							</ResponsiveContainer>
						</div>
					)}
				</DashboardWidget>

				<DashboardWidget
					title="Order Status Mix"
					subtitle="Distribution across fulfillment stages"
					headingId="chart-status-heading"
				>
					{ordersLoading ? (
						<WidgetSkeleton
							variant="chart"
							label="Loading order distribution"
						/>
					) : ordersError ? (
						<WidgetError
							title="Unable to load order breakdown"
							message="Order status counts could not be calculated."
							onRetry={onRetryOrders}
						/>
					) : activeStatuses.length === 0 ? (
						<WidgetEmpty
							title="No orders to categorize"
							description="Order status distribution appears once customers place orders in the selected period."
							icon={<PieChartIcon size={22} />}
						/>
					) : (
						<div className="status-donut">
							<div
								className="status-donut__chart"
								role="img"
								aria-label={`Order status donut chart totaling ${totalOrdersCount} orders`}
							>
								<ResponsiveContainer width="100%" height={200}>
									<PieChart>
										<Pie
											data={activeStatuses}
											dataKey="count"
											nameKey="label"
											cx="50%"
											cy="50%"
											innerRadius={56}
											outerRadius={82}
											paddingAngle={3}
										>
											{activeStatuses.map((entry) => (
												<Cell
													key={entry.status}
													fill={entry.color}
												/>
											))}
										</Pie>
										<Tooltip
											formatter={(value: unknown) => [
												formatNumber(Number(value ?? 0)),
												'Orders',
											]}
											contentStyle={{
												backgroundColor:
													'var(--surface-elevated)',
												border: '1px solid var(--border-strong)',
												borderRadius: '0.75rem',
												color: 'var(--text-primary)',
												fontSize: '0.82rem',
											}}
										/>
									</PieChart>
								</ResponsiveContainer>
								<div className="status-donut__center">
									<span className="status-donut__total">
										{formatNumber(totalOrdersCount)}
									</span>
									<span className="status-donut__caption">
										Orders
									</span>
								</div>
							</div>

							<ul className="status-donut__legend">
								{orderStatusBreakdown.map((item) => (
									<li
										key={item.status}
										className="status-donut__legend-item"
									>
										<span
											className="status-donut__swatch"
											style={{
												backgroundColor: item.color,
											}}
											aria-hidden="true"
										/>
										<span className="status-donut__legend-label">
											{item.label}
										</span>
										<span className="status-donut__legend-val font-mono">
											{item.count} ({formatPercent(item.share)})
										</span>
									</li>
								))}
							</ul>
						</div>
					)}
				</DashboardWidget>
			</div>

			<DashboardWidget
				title="Catalog & Inventory by Category"
				subtitle="Products listed and total units available per instrument category"
				headingId="chart-category-heading"
				actionLabel="Manage Catalog"
				actionHref={APP_ROUTES.PRODUCTS}
			>
				{productsLoading ? (
					<WidgetSkeleton
						variant="chart"
						label="Loading category inventory chart"
					/>
				) : productsError ? (
					<WidgetError
						title="Unable to load catalog metrics"
						message="Product and category data could not be retrieved from the API."
						onRetry={onRetryProducts}
					/>
				) : categoryInventory.length === 0 ? (
					<WidgetEmpty
						title="No products in catalog yet"
						description="Add instruments and studio gear to see product counts and inventory volume by category."
						icon={<BarChart3 size={22} />}
						actionLabel="Add First Product"
						actionHref={APP_ROUTES.PRODUCTS_NEW}
					/>
				) : (
					<div
						className="dashboard-chart-canvas"
						role="img"
						aria-label={`Category inventory bar chart across ${categoryInventory.length} categories`}
					>
						<ResponsiveContainer width="100%" height={260}>
							<BarChart
								data={[...categoryInventory]}
								margin={{
									top: 10,
									right: 12,
									left: 0,
									bottom: 4,
								}}
							>
								<CartesianGrid
									strokeDasharray="3 3"
									stroke="var(--border-subtle)"
									vertical={false}
								/>
								<XAxis
									dataKey="categoryName"
									tick={{
										fill: 'var(--text-muted)',
										fontSize: 12,
									}}
									axisLine={false}
									tickLine={false}
								/>
								<YAxis
									tick={{
										fill: 'var(--text-muted)',
										fontSize: 12,
									}}
									axisLine={false}
									tickLine={false}
									allowDecimals={false}
								/>
								<Tooltip
									contentStyle={{
										backgroundColor:
											'var(--surface-elevated)',
										border: '1px solid var(--border-strong)',
										borderRadius: '0.75rem',
										color: 'var(--text-primary)',
										fontSize: '0.82rem',
									}}
								/>
								<Bar
									dataKey="productCount"
									name="Products"
									fill="#6366f1"
									radius={[6, 6, 0, 0]}
									maxBarSize={36}
								/>
								<Bar
									dataKey="stockUnits"
									name="Stock Units"
									fill="#10b981"
									radius={[6, 6, 0, 0]}
									maxBarSize={36}
								/>
							</BarChart>
						</ResponsiveContainer>
					</div>
				)}
			</DashboardWidget>
		</section>
	);
}
