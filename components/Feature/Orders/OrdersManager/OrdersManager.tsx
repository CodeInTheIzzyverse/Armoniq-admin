'use client';

import { useMemo, useState } from 'react';
import {
	Calendar,
	FilterX,
	RefreshCw,
	Search,
	ShoppingBag,
	UserSearch,
} from 'lucide-react';
import { useAdminOrders } from '@/hooks/useOrders';
import { formatCurrency } from '@/lib/formatters';
import {
	ALL_ORDER_STATUSES,
	ALL_PAYMENT_METHODS,
	ALL_PAYMENT_STATUSES,
	computeOrderSummaryMetrics,
	filterOrdersByCriteria,
	isDateRangeValid,
	ORDER_STATUS_META,
	PAYMENT_METHOD_LABELS,
	PAYMENT_STATUS_META,
} from '@/lib/order-lifecycle';
import { OrdersTable } from '@/components/Feature/Orders/OrdersTable/OrdersTable';
import { Button } from '@/components/UI/Button/Button';
import { Pagination } from '@/components/UI/Pagination/Pagination';
import {
	WidgetEmpty,
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import type {
	OrderSortBy,
	OrderSortOrder,
	OrderStatus,
	OrdersQueryParams,
	PaymentMethod,
	PaymentStatus,
} from '@/types/order.types';
import './OrdersManager.scss';

const PAGE_SIZE = 10;
const BROAD_FETCH_LIMIT = 100;

export function OrdersManager() {
	const [page, setPage] = useState(1);
	const [searchInput, setSearchInput] = useState('');
	const [customerFilter, setCustomerFilter] = useState('');
	const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
	const [paymentStatusFilter, setPaymentStatusFilter] = useState<
		PaymentStatus | ''
	>('');
	const [paymentMethodFilter, setPaymentMethodFilter] = useState<
		PaymentMethod | ''
	>('');
	const [dateFrom, setDateFrom] = useState('');
	const [dateTo, setDateTo] = useState('');
	const [sortBy, setSortBy] = useState<OrderSortBy>('createdAt');
	const [sortOrder, setSortOrder] = useState<OrderSortOrder>('desc');
	const [sortAnnouncement, setSortAnnouncement] = useState('');

	const hasClientSideFilters = Boolean(
		customerFilter.trim() || dateFrom || dateTo,
	);
	const dateRangeValid = isDateRangeValid(dateFrom, dateTo);

	const queryParams = useMemo<OrdersQueryParams>(() => {
		return {
			page: hasClientSideFilters ? 1 : page,
			limit: hasClientSideFilters ? BROAD_FETCH_LIMIT : PAGE_SIZE,
			...(statusFilter ? { status: statusFilter } : {}),
			...(paymentStatusFilter
				? { paymentStatus: paymentStatusFilter }
				: {}),
			...(paymentMethodFilter
				? { paymentMethod: paymentMethodFilter }
				: {}),
			...(!hasClientSideFilters && searchInput.trim()
				? { search: searchInput.trim() }
				: {}),
			sortBy,
			sortOrder,
		};
	}, [
		hasClientSideFilters,
		page,
		statusFilter,
		paymentStatusFilter,
		paymentMethodFilter,
		searchInput,
		sortBy,
		sortOrder,
	]);

	const ordersQuery = useAdminOrders(queryParams);

	const filteredAndPaginated = useMemo(() => {
		const rawItems = ordersQuery.data?.data ?? [];
		const rawMeta = ordersQuery.data?.meta;

		if (!hasClientSideFilters) {
			return {
				orders: rawItems,
				total: rawMeta?.total ?? rawItems.length,
				totalPages: rawMeta?.pages ?? 1,
				currentPage: rawMeta?.page ?? page,
			};
		}

		const locallyFiltered = dateRangeValid
			? filterOrdersByCriteria(rawItems, {
					search: searchInput,
					customer: customerFilter,
					dateFrom,
					dateTo,
				})
			: [];

		const total = locallyFiltered.length;
		const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
		const safePage = Math.min(page, totalPages);
		const start = (safePage - 1) * PAGE_SIZE;

		return {
			orders: locallyFiltered.slice(start, start + PAGE_SIZE),
			total,
			totalPages,
			currentPage: safePage,
		};
	}, [
		ordersQuery.data,
		hasClientSideFilters,
		dateRangeValid,
		searchInput,
		customerFilter,
		dateFrom,
		dateTo,
		page,
	]);

	const summary = useMemo(
		() =>
			computeOrderSummaryMetrics(
				filteredAndPaginated.orders,
				filteredAndPaginated.total,
			),
		[filteredAndPaginated.orders, filteredAndPaginated.total],
	);

	const activeFilterCount = [
		searchInput.trim(),
		customerFilter.trim(),
		statusFilter,
		paymentStatusFilter,
		paymentMethodFilter,
		dateFrom,
		dateTo,
	].filter(Boolean).length;

	const handleSort = (column: OrderSortBy) => {
		const nextOrder: OrderSortOrder =
			sortBy === column && sortOrder === 'asc' ? 'desc' : 'asc';
		setSortBy(column);
		setSortOrder(nextOrder);
		setPage(1);
		const labelMap: Record<OrderSortBy, string> = {
			createdAt: 'Date',
			total: 'Total',
			status: 'Order Status',
		};
		setSortAnnouncement(
			`Sorted orders by ${labelMap[column]}, ${nextOrder === 'asc' ? 'ascending' : 'descending'}.`,
		);
	};

	const handleResetFilters = () => {
		setSearchInput('');
		setCustomerFilter('');
		setStatusFilter('');
		setPaymentStatusFilter('');
		setPaymentMethodFilter('');
		setDateFrom('');
		setDateTo('');
		setSortBy('createdAt');
		setSortOrder('desc');
		setPage(1);
	};

	return (
		<div className="orders-manager">
			<header className="orders-manager__header">
				<div>
					<h2 className="orders-manager__title">Orders Management</h2>
					<p className="orders-manager__subtitle">
						Monitor customer orders, filter by payment or date,
						advance fulfillment statuses, and assign shipping
						tracking numbers.
					</p>
				</div>

				<div className="orders-manager__header-actions">
					<Button
						variant="secondary"
						size="sm"
						onClick={() => void ordersQuery.refetch()}
						loading={ordersQuery.isFetching}
					>
						<RefreshCw size={15} aria-hidden="true" />
						<span>Refresh</span>
					</Button>
				</div>
			</header>

			<section
				className="orders-stats"
				aria-label="Order summary metrics"
			>
				<div className="orders-stat-card">
					<span className="orders-stat-card__label">
						Matching Orders
					</span>
					<strong className="orders-stat-card__value font-mono">
						{summary.totalOrders}
					</strong>
				</div>
				<div className="orders-stat-card">
					<span className="orders-stat-card__label">
						Pending Review
					</span>
					<strong className="orders-stat-card__value font-mono">
						{summary.pendingCount}
					</strong>
				</div>
				<div className="orders-stat-card">
					<span className="orders-stat-card__label">
						In Fulfillment
					</span>
					<strong className="orders-stat-card__value font-mono">
						{summary.inFulfillmentCount}
					</strong>
				</div>
				<div className="orders-stat-card">
					<span className="orders-stat-card__label">Delivered</span>
					<strong className="orders-stat-card__value font-mono">
						{summary.deliveredCount}
					</strong>
				</div>
				<div className="orders-stat-card orders-stat-card--accent">
					<span className="orders-stat-card__label">
						Page Revenue
					</span>
					<strong className="orders-stat-card__value font-mono">
						{formatCurrency(summary.visibleRevenue)}
					</strong>
				</div>
			</section>

			<section className="orders-filters" aria-label="Filter orders">
				<div className="orders-filters__row">
					<div className="orders-filters__field orders-filters__field--wide">
						<label
							htmlFor="orders-search"
							className="orders-filters__label"
						>
							Order ID or Tracking
						</label>
						<div className="orders-filters__input-wrap">
							<Search
								size={15}
								className="orders-filters__icon"
								aria-hidden="true"
							/>
							<input
								id="orders-search"
								type="search"
								className="orders-filters__input orders-filters__input--icon"
								placeholder="Search by order ID or tracking number..."
								value={searchInput}
								onChange={(event) => {
									setSearchInput(event.target.value);
									setPage(1);
								}}
							/>
						</div>
					</div>

					<div className="orders-filters__field orders-filters__field--wide">
						<label
							htmlFor="orders-customer-filter"
							className="orders-filters__label"
						>
							Customer
						</label>
						<div className="orders-filters__input-wrap">
							<UserSearch
								size={15}
								className="orders-filters__icon"
								aria-hidden="true"
							/>
							<input
								id="orders-customer-filter"
								type="search"
								className="orders-filters__input orders-filters__input--icon"
								placeholder="Name, email, or phone..."
								value={customerFilter}
								onChange={(event) => {
									setCustomerFilter(event.target.value);
									setPage(1);
								}}
							/>
						</div>
					</div>

					<div className="orders-filters__field">
						<label
							htmlFor="orders-status-filter"
							className="orders-filters__label"
						>
							Order Status
						</label>
						<select
							id="orders-status-filter"
							className="orders-filters__select"
							value={statusFilter}
							onChange={(event) => {
								setStatusFilter(
									event.target.value as OrderStatus | '',
								);
								setPage(1);
							}}
						>
							<option value="">All Statuses</option>
							{ALL_ORDER_STATUSES.map((status) => (
								<option key={status} value={status}>
									{ORDER_STATUS_META[status].label}
								</option>
							))}
						</select>
					</div>

					<div className="orders-filters__field">
						<label
							htmlFor="orders-payment-status-filter"
							className="orders-filters__label"
						>
							Payment Status
						</label>
						<select
							id="orders-payment-status-filter"
							className="orders-filters__select"
							value={paymentStatusFilter}
							onChange={(event) => {
								setPaymentStatusFilter(
									event.target.value as PaymentStatus | '',
								);
								setPage(1);
							}}
						>
							<option value="">All Payments</option>
							{ALL_PAYMENT_STATUSES.map((status) => (
								<option key={status} value={status}>
									{PAYMENT_STATUS_META[status].label}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="orders-filters__row orders-filters__row--secondary">
					<div className="orders-filters__field">
						<label
							htmlFor="orders-payment-method-filter"
							className="orders-filters__label"
						>
							Payment Method
						</label>
						<select
							id="orders-payment-method-filter"
							className="orders-filters__select"
							value={paymentMethodFilter}
							onChange={(event) => {
								setPaymentMethodFilter(
									event.target.value as PaymentMethod | '',
								);
								setPage(1);
							}}
						>
							<option value="">All Methods</option>
							{ALL_PAYMENT_METHODS.map((method) => (
								<option key={method} value={method}>
									{PAYMENT_METHOD_LABELS[method]}
								</option>
							))}
						</select>
					</div>

					<div className="orders-filters__field">
						<label
							htmlFor="orders-date-from"
							className="orders-filters__label"
						>
							<Calendar size={12} aria-hidden="true" />
							<span>From Date</span>
						</label>
						<input
							id="orders-date-from"
							type="date"
							className="orders-filters__input"
							value={dateFrom}
							max={dateTo || undefined}
							onChange={(event) => {
								setDateFrom(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div className="orders-filters__field">
						<label
							htmlFor="orders-date-to"
							className="orders-filters__label"
						>
							<Calendar size={12} aria-hidden="true" />
							<span>To Date</span>
						</label>
						<input
							id="orders-date-to"
							type="date"
							className="orders-filters__input"
							value={dateTo}
							min={dateFrom || undefined}
							onChange={(event) => {
								setDateTo(event.target.value);
								setPage(1);
							}}
						/>
					</div>

					<div className="orders-filters__actions">
						{activeFilterCount > 0 && (
							<Button
								variant="ghost"
								size="sm"
								onClick={handleResetFilters}
							>
								<FilterX size={15} aria-hidden="true" />
								<span>Reset ({activeFilterCount})</span>
							</Button>
						)}
					</div>
				</div>

				{!dateRangeValid && (
					<p className="orders-filters__error" role="alert">
						The &ldquo;From Date&rdquo; cannot be later than
						&ldquo;To Date&rdquo;.
					</p>
				)}
			</section>

			{ordersQuery.isLoading ? (
				<div className="orders-surface">
					<WidgetSkeleton
						variant="table"
						label="Loading customer orders"
					/>
				</div>
			) : ordersQuery.isError ? (
				<div className="orders-surface">
					<WidgetError
						title="Unable to load orders"
						message="Could not retrieve the administrative orders queue from the Armoniq API."
						onRetry={() => void ordersQuery.refetch()}
					/>
				</div>
			) : filteredAndPaginated.orders.length === 0 ? (
				<div className="orders-surface">
					<WidgetEmpty
						title={
							activeFilterCount > 0
								? 'No orders match your filters'
								: 'No customer orders yet'
						}
						description={
							activeFilterCount > 0
								? 'Try broadening your search, date range, customer, or status filters.'
								: 'Completed customer checkouts from the Armoniq storefront will appear here for fulfillment.'
						}
						icon={<ShoppingBag size={22} />}
					/>
				</div>
			) : (
				<>
					<OrdersTable
						orders={filteredAndPaginated.orders}
						sortBy={sortBy}
						sortOrder={sortOrder}
						sortAnnouncement={sortAnnouncement}
						onSort={handleSort}
					/>

					<Pagination
						page={filteredAndPaginated.currentPage}
						totalPages={filteredAndPaginated.totalPages}
						totalItems={filteredAndPaginated.total}
						limit={PAGE_SIZE}
						onPageChange={setPage}
					/>
				</>
			)}
		</div>
	);
}
