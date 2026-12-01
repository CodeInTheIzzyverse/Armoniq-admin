'use client';

import Link from 'next/link';
import {
	ArrowDown,
	ArrowUp,
	ArrowUpDown,
	Eye,
	Package,
	Truck,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
	formatCurrency,
	formatOrderCode,
	formatShortDate,
} from '@/lib/formatters';
import {
	formatCustomerDisplayName,
	ORDER_STATUS_META,
	PAYMENT_METHOD_LABELS,
	PAYMENT_STATUS_META,
} from '@/lib/order-lifecycle';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import type {
	AdminOrderDetail,
	OrderSortBy,
	OrderSortOrder,
} from '@/types/order.types';
import './OrdersTable.scss';

export interface OrdersTableProps {
	orders: readonly AdminOrderDetail[];
	sortBy: OrderSortBy;
	sortOrder: OrderSortOrder;
	sortAnnouncement: string;
	onSort: (column: OrderSortBy) => void;
}

function SortableColumnHeader({
	column,
	label,
	activeSortBy,
	sortOrder,
	onSort,
}: {
	column: OrderSortBy;
	label: string;
	activeSortBy: OrderSortBy;
	sortOrder: OrderSortOrder;
	onSort: (column: OrderSortBy) => void;
}) {
	const isActive = activeSortBy === column;
	let ariaSort: 'ascending' | 'descending' | undefined;
	if (isActive) {
		ariaSort = sortOrder === 'asc' ? 'ascending' : 'descending';
	}

	let sortIcon = <ArrowUpDown size={14} />;
	if (isActive) {
		sortIcon =
			sortOrder === 'asc' ? (
				<ArrowUp size={14} />
			) : (
				<ArrowDown size={14} />
			);
	}

	const ariaDescriptionAttr = {
		'aria-description': 'Sortable',
	} as Record<string, string>;

	return (
		<th scope="col" aria-sort={ariaSort}>
			<button
				type="button"
				className="orders-table__sort-btn"
				{...ariaDescriptionAttr}
				onClick={() => onSort(column)}
			>
				<span>{label}</span>
				<span className="orders-table__sort-icon" aria-hidden="true">
					{sortIcon}
				</span>
			</button>
		</th>
	);
}

export function OrdersTable({
	orders,
	sortBy,
	sortOrder,
	sortAnnouncement,
	onSort,
}: OrdersTableProps) {
	return (
		<div className="orders-table-block">
			<output className="orders-table-status">
				{sortAnnouncement}
			</output>

			<div
				role="region"
				aria-labelledby="orders-table-caption"
				className="orders-table-wrapper"
			>
				<table className="orders-table">
					<caption
						id="orders-table-caption"
						className="visually-hidden"
					>
						Administrative customer orders table
					</caption>
					<thead>
						<tr>
							<th scope="col">Order</th>
							<th scope="col">Customer</th>
							<th scope="col">Items</th>
							<SortableColumnHeader
								column="total"
								label="Total"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<SortableColumnHeader
								column="status"
								label="Order Status"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Payment</th>
							<th scope="col">Tracking</th>
							<SortableColumnHeader
								column="createdAt"
								label="Date"
								activeSortBy={sortBy}
								sortOrder={sortOrder}
								onSort={onSort}
							/>
							<th scope="col">Actions</th>
						</tr>
					</thead>
					<tbody>
						{orders.map((order) => {
							const orderCode = formatOrderCode(order.id);
							const customerName =
								formatCustomerDisplayName(order);
							const totalUnits = order.items.reduce(
								(sum, item) => sum + item.quantity,
								0,
							);
							const firstItemName = order.items[0]?.name ?? '—';
							const statusMeta = ORDER_STATUS_META[order.status];
							const paymentMeta =
								PAYMENT_STATUS_META[order.paymentStatus];
							const detailHref = `${APP_ROUTES.ORDERS}/${encodeURIComponent(order.id)}`;

							return (
								<tr key={order.id}>
									<th
										scope="row"
										className="orders-table__code-cell"
									>
										<Link
											href={detailHref}
											className="orders-table__code-link font-mono"
										>
											{orderCode}
										</Link>
									</th>
									<td>
										<div className="orders-table__customer">
											<span className="orders-table__customer-name">
												{customerName}
											</span>
											{order.customer?.email && (
												<span className="orders-table__customer-email">
													{order.customer.email}
												</span>
											)}
										</div>
									</td>
									<td>
										<div className="orders-table__items">
											<span className="orders-table__items-count font-mono">
												<Package
													size={13}
													aria-hidden="true"
												/>
												<span>
													{totalUnits}{' '}
													{totalUnits === 1
														? 'unit'
														: 'units'}
												</span>
											</span>
											<span className="orders-table__items-preview">
												{firstItemName}
												{order.items.length > 1
													? ` +${order.items.length - 1} more`
													: ''}
											</span>
										</div>
									</td>
									<td data-value={order.total}>
										<div className="orders-table__total">
											<strong className="font-mono">
												{formatCurrency(order.total)}
											</strong>
											<span className="orders-table__method">
												{
													PAYMENT_METHOD_LABELS[
														order.paymentMethod
													]
												}
											</span>
										</div>
									</td>
									<td>
										<StatusBadge
											label={statusMeta.label}
											tone={statusMeta.tone}
										/>
									</td>
									<td>
										<StatusBadge
											label={paymentMeta.label}
											tone={paymentMeta.tone}
											dot={false}
										/>
									</td>
									<td>
										{order.trackingNumber ? (
											<div className="orders-table__tracking">
												<span className="orders-table__tracking-code font-mono">
													<Truck
														size={13}
														aria-hidden="true"
													/>
													<span>
														{order.trackingNumber}
													</span>
												</span>
												{order.shippingCarrier && (
													<span className="orders-table__tracking-carrier">
														{order.shippingCarrier}
													</span>
												)}
											</div>
										) : (
											<span className="orders-table__tracking-empty">
												Not assigned
											</span>
										)}
									</td>
									<td>
										<time
											dateTime={order.createdAt}
											className="orders-table__date"
										>
											{formatShortDate(order.createdAt)}
										</time>
									</td>
									<td>
										<Link
											href={detailHref}
											className="orders-table__action-link"
											aria-label={`View details for order ${orderCode}`}
										>
											<Eye size={14} aria-hidden="true" />
											<span>Details</span>
										</Link>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}
