'use client';

import { ShoppingBag } from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
	formatCurrency,
	formatOrderCode,
	formatShortDate,
} from '@/lib/formatters';
import { DashboardWidget } from '@/components/Feature/Dashboard/DashboardWidget/DashboardWidget';
import {
	StatusBadge,
	type StatusTone,
} from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	OrderRecord,
	OrderStatus,
	OrderStatusBreakdownItem,
	PaymentStatus,
} from '@/types/dashboard.types';
import './OrderOverview.scss';

function getOrderTone(status: OrderStatus): StatusTone {
	switch (status) {
		case 'DELIVERED':
			return 'success';
		case 'PENDING':
			return 'warning';
		case 'CONFIRMED':
		case 'SHIPPED':
			return 'info';
		case 'PROCESSING':
			return 'accent';
		case 'CANCELLED':
			return 'danger';
	}
}

function getPaymentTone(status: PaymentStatus): StatusTone {
	switch (status) {
		case 'COMPLETED':
			return 'success';
		case 'PENDING':
			return 'warning';
		case 'FAILED':
			return 'danger';
		case 'REFUNDED':
			return 'neutral';
	}
}

function formatCustomerName(order: OrderRecord): string {
	if (!order.customer) {
		return 'Guest Customer';
	}
	const full =
		`${order.customer.firstName} ${order.customer.lastName}`.trim();
	return full || order.customer.email;
}

export interface OrderOverviewProps {
	orders: readonly OrderRecord[];
	statusBreakdown: readonly OrderStatusBreakdownItem[];
	isLoading: boolean;
	isError: boolean;
	onRetry: () => void;
}

export function OrderOverview({
	orders,
	statusBreakdown,
	isLoading,
	isError,
	onRetry,
}: OrderOverviewProps) {
	return (
		<DashboardWidget
			title="Order Overview"
			subtitle="Latest customer orders and live fulfillment pipeline"
			headingId="order-overview-heading"
			actionLabel="All Orders"
			actionHref={APP_ROUTES.ORDERS}
		>
			{isLoading ? (
				<WidgetSkeleton
					variant="table"
					label="Loading recent orders"
				/>
			) : isError ? (
				<WidgetError
					title="Unable to load recent orders"
					message="Could not retrieve the administrative order queue."
					onRetry={onRetry}
				/>
			) : orders.length === 0 ? (
				<WidgetEmpty
					title="No orders recorded yet"
					description="When customers complete checkout on Armoniq, their orders and fulfillment statuses will appear here."
					icon={<ShoppingBag size={22} />}
					actionLabel="Go to Orders"
					actionHref={APP_ROUTES.ORDERS}
				/>
			) : (
				<>
					<ul
						className="order-pipeline"
						aria-label="Order counts by status"
					>
						{statusBreakdown.map((item) => (
							<li
								key={item.status}
								className="order-pipeline__item"
							>
								<span
									className="order-pipeline__dot"
									style={{ backgroundColor: item.color }}
									aria-hidden="true"
								/>
								<span className="order-pipeline__label">
									{item.label}
								</span>
								<strong className="order-pipeline__count font-mono">
									{item.count}
								</strong>
							</li>
						))}
					</ul>

					<div
						tabIndex={0}
						role="region"
						aria-labelledby="recent-orders-caption"
						className="table-wrapper"
					>
						<table className="recent-orders-table">
							<caption
								id="recent-orders-caption"
								className="visually-hidden"
							>
								Recent customer orders
							</caption>
							<thead>
								<tr>
									<th scope="col">Order</th>
									<th scope="col">Customer</th>
									<th scope="col">Items</th>
									<th scope="col">Total</th>
									<th scope="col">Status</th>
									<th scope="col">Payment</th>
									<th scope="col">Date</th>
								</tr>
							</thead>
							<tbody>
								{orders.map((order) => {
									const totalUnits = order.items.reduce(
										(sum, item) => sum + item.quantity,
										0,
									);
									return (
										<tr key={order.id}>
											<th
												scope="row"
												className="recent-orders-table__code font-mono"
											>
												{formatOrderCode(order.id)}
											</th>
											<td>
												<span className="recent-orders-table__customer">
													{formatCustomerName(order)}
												</span>
											</td>
											<td className="font-mono">
												{totalUnits}{' '}
												{totalUnits === 1
													? 'unit'
													: 'units'}
											</td>
											<td className="recent-orders-table__total font-mono">
												{formatCurrency(order.total)}
											</td>
											<td>
												<StatusBadge
													label={order.status}
													tone={getOrderTone(
														order.status,
													)}
												/>
											</td>
											<td>
												<StatusBadge
													label={order.paymentStatus}
													tone={getPaymentTone(
														order.paymentStatus,
													)}
													dot={false}
												/>
											</td>
											<td className="recent-orders-table__date">
												{formatShortDate(
													order.createdAt,
												)}
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</>
			)}
		</DashboardWidget>
	);
}
