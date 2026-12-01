'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
	ArrowLeft,
	Check,
	Copy,
	CreditCard,
	FileText,
	MapPin,
	Music2,
	Package,
	Phone,
	Mail,
	User,
	XCircle,
} from 'lucide-react';
import { APP_ROUTES } from '@/constants/routes';
import {
	useOrderDetail,
	useUpdateOrderStatus,
	useUpdateOrderTracking,
} from '@/hooks/useOrders';
import {
	formatCurrency,
	formatOrderCode,
	formatRelativeTime,
	formatShortDate,
} from '@/lib/formatters';
import {
	formatCustomerDisplayName,
	formatShippingAddressLines,
	getOrderStepIndex,
	ORDER_PIPELINE_STEPS,
	ORDER_STATUS_META,
	PAYMENT_METHOD_LABELS,
	PAYMENT_STATUS_META,
} from '@/lib/order-lifecycle';
import { OrderStatusPanel } from '@/components/Feature/Orders/OrderStatusPanel/OrderStatusPanel';
import { OrderTrackingPanel } from '@/components/Feature/Orders/OrderTrackingPanel/OrderTrackingPanel';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import {
	WidgetError,
	WidgetSkeleton,
} from '@/components/UI/WidgetState/WidgetState';
import './OrderDetailView.scss';

export interface OrderDetailViewProps {
	orderId: string;
}

export function OrderDetailView({ orderId }: OrderDetailViewProps) {
	const [copiedId, setCopiedId] = useState(false);

	const orderQuery = useOrderDetail(orderId);
	const updateStatusMutation = useUpdateOrderStatus();
	const updateTrackingMutation = useUpdateOrderTracking();

	const handleCopyOrderId = async (id: string) => {
		try {
			await navigator.clipboard?.writeText(id);
			setCopiedId(true);
			window.setTimeout(() => setCopiedId(false), 1800);
		} catch {
			// Clipboard API unavailable in restricted contexts
		}
	};

	if (orderQuery.isLoading) {
		return (
			<div className="order-detail">
				<div className="order-detail__top-nav">
					<Link
						href={APP_ROUTES.ORDERS}
						className="order-detail__back"
					>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Orders</span>
					</Link>
				</div>
				<div className="order-detail__surface">
					<WidgetSkeleton
						variant="list"
						label="Loading order details"
					/>
				</div>
			</div>
		);
	}

	if (orderQuery.isError || !orderQuery.data) {
		return (
			<div className="order-detail">
				<div className="order-detail__top-nav">
					<Link
						href={APP_ROUTES.ORDERS}
						className="order-detail__back"
					>
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Orders</span>
					</Link>
				</div>
				<div className="order-detail__surface">
					<WidgetError
						title="Unable to load order details"
						message="The requested order could not be found or retrieved from the Armoniq API."
						onRetry={() => void orderQuery.refetch()}
					/>
				</div>
			</div>
		);
	}

	const order = orderQuery.data;
	const orderCode = formatOrderCode(order.id);
	const statusMeta = ORDER_STATUS_META[order.status];
	const paymentMeta = PAYMENT_STATUS_META[order.paymentStatus];
	const currentStepIndex = getOrderStepIndex(order.status);
	const addressLines = formatShippingAddressLines(order.shippingAddress);
	const customerName = formatCustomerDisplayName(order);
	const totalUnits = order.items.reduce(
		(sum, item) => sum + item.quantity,
		0,
	);

	return (
		<div className="order-detail">
			<div className="order-detail__top-nav">
				<Link href={APP_ROUTES.ORDERS} className="order-detail__back">
					<ArrowLeft size={16} aria-hidden="true" />
					<span>Back to Orders</span>
				</Link>
			</div>

			<header className="order-detail__hero">
				<div className="order-detail__hero-main">
					<div className="order-detail__hero-title-row">
						<h2 className="order-detail__title font-mono">
							Order {orderCode}
						</h2>
						<StatusBadge
							label={statusMeta.label}
							tone={statusMeta.tone}
						/>
						<StatusBadge
							label={`Payment: ${paymentMeta.label}`}
							tone={paymentMeta.tone}
							dot={false}
						/>
					</div>

					<div className="order-detail__hero-meta">
						<button
							type="button"
							className="order-detail__copy-id font-mono"
							onClick={() => void handleCopyOrderId(order.id)}
							aria-label={`Copy full order ID ${order.id}`}
						>
							<span>ID: {order.id}</span>
							{copiedId ? (
								<Check size={13} aria-hidden="true" />
							) : (
								<Copy size={13} aria-hidden="true" />
							)}
						</button>
						<span className="order-detail__timestamp">
							Placed{' '}
							<time dateTime={order.createdAt}>
								{formatShortDate(order.createdAt)}
							</time>{' '}
							({formatRelativeTime(order.createdAt)})
						</span>
					</div>
				</div>

				<div className="order-detail__hero-total">
					<span className="order-detail__hero-total-label">
						Order Total
					</span>
					<strong className="order-detail__hero-total-value font-mono">
						{formatCurrency(order.total)}
					</strong>
				</div>
			</header>

			{order.status === 'CANCELLED' ? (
				<output
					className="order-detail__cancelled-banner"
					aria-label="Order cancelled notice"
				>
					<XCircle size={20} aria-hidden="true" />
					<div>
						<strong>This order was cancelled</strong>
						<p>
							{order.cancelledReason ||
								'Cancelled by administrator. Product stock was restored.'}
						</p>
					</div>
				</output>
			) : (
				<section
					className="order-stepper"
					aria-label="Fulfillment lifecycle progress"
				>
					<ol className="order-stepper__list">
						{ORDER_PIPELINE_STEPS.map((step, index) => {
							const isCompleted = index < currentStepIndex;
							const isCurrent = index === currentStepIndex;
							let stepState: 'completed' | 'current' | 'upcoming' =
								'upcoming';
							if (isCompleted) {
								stepState = 'completed';
							} else if (isCurrent) {
								stepState = 'current';
							}

							return (
								<li
									key={step}
									className={`order-stepper__step order-stepper__step--${stepState}`}
									aria-current={
										isCurrent ? 'step' : undefined
									}
								>
									<span
										className="order-stepper__dot"
										aria-hidden="true"
									>
										{isCompleted ? (
											<Check size={13} />
										) : (
											index + 1
										)}
									</span>
									<span className="order-stepper__label">
										{ORDER_STATUS_META[step].label}
									</span>
								</li>
							);
						})}
					</ol>
				</section>
			)}

			<div className="order-detail__grid">
				<div className="order-detail__main">
					<section
						className="order-card"
						aria-labelledby="order-items-heading"
					>
						<div className="order-card__header">
							<div className="order-card__title-row">
								<Package size={17} aria-hidden="true" />
								<h3 id="order-items-heading">
									Ordered Products
								</h3>
							</div>
							<span className="order-card__count font-mono">
								{totalUnits}{' '}
								{totalUnits === 1 ? 'unit' : 'units'}
							</span>
						</div>

						<ul className="order-items">
							{order.items.map((item) => (
								<li
									key={`${item.productId}-${item.name}`}
									className="order-items__row"
								>
									<div className="order-items__thumb">
										{item.image ? (
											/* eslint-disable-next-line @next/next/no-img-element */
											<img
												src={item.image}
												alt={item.name}
												loading="lazy"
											/>
										) : (
											<Music2
												size={18}
												aria-hidden="true"
											/>
										)}
									</div>

									<div className="order-items__info">
										<Link
											href={`${APP_ROUTES.PRODUCTS}/${encodeURIComponent(item.productId)}`}
											className="order-items__name"
										>
											{item.name}
										</Link>
										<span className="order-items__unit font-mono">
											{formatCurrency(item.price)} ×{' '}
											{item.quantity}
										</span>
									</div>

									<strong className="order-items__subtotal font-mono">
										{formatCurrency(item.subtotal)}
									</strong>
								</li>
							))}
						</ul>

						<dl className="order-totals">
							<div className="order-totals__row">
								<dt>Subtotal</dt>
								<dd className="font-mono">
									{formatCurrency(order.subtotal)}
								</dd>
							</div>
							<div className="order-totals__row">
								<dt>Shipping</dt>
								<dd className="font-mono">
									{order.shippingCost === 0
										? 'Free'
										: formatCurrency(order.shippingCost)}
								</dd>
							</div>
							<div className="order-totals__row order-totals__row--grand">
								<dt>Grand Total</dt>
								<dd className="font-mono">
									{formatCurrency(order.total)}
								</dd>
							</div>
						</dl>
					</section>

					<div className="order-detail__info-grid">
						<section
							className="order-card"
							aria-labelledby="order-customer-heading"
						>
							<div className="order-card__header">
								<div className="order-card__title-row">
									<User size={17} aria-hidden="true" />
									<h3 id="order-customer-heading">
										Customer
									</h3>
								</div>
							</div>

							<div className="order-info-list">
								<strong className="order-info-list__primary">
									{customerName}
								</strong>
								{order.customer?.email && (
									<a
										href={`mailto:${order.customer.email}`}
										className="order-info-list__link"
									>
										<Mail size={14} aria-hidden="true" />
										<span>{order.customer.email}</span>
									</a>
								)}
								{order.customer?.phone && (
									<a
										href={`tel:${order.customer.phone}`}
										className="order-info-list__link font-mono"
									>
										<Phone size={14} aria-hidden="true" />
										<span>{order.customer.phone}</span>
									</a>
								)}
								<span className="order-info-list__muted font-mono">
									User ID: {order.userId}
								</span>
							</div>
						</section>

						<section
							className="order-card"
							aria-labelledby="order-address-heading"
						>
							<div className="order-card__header">
								<div className="order-card__title-row">
									<MapPin size={17} aria-hidden="true" />
									<h3 id="order-address-heading">
										Shipping Address
									</h3>
								</div>
								{order.shippingAddress?.name && (
									<span className="order-card__tag">
										{order.shippingAddress.name}
									</span>
								)}
							</div>

							{addressLines.length > 0 ? (
								<address className="order-address">
									{addressLines.map((line) => (
										<span key={line}>{line}</span>
									))}
								</address>
							) : (
								<p className="order-info-list__muted">
									No shipping address snapshot recorded.
								</p>
							)}
						</section>
					</div>

					<div className="order-detail__info-grid">
						<section
							className="order-card"
							aria-labelledby="order-payment-heading"
						>
							<div className="order-card__header">
								<div className="order-card__title-row">
									<CreditCard size={17} aria-hidden="true" />
									<h3 id="order-payment-heading">
										Payment Information
									</h3>
								</div>
								<StatusBadge
									label={paymentMeta.label}
									tone={paymentMeta.tone}
									dot={false}
								/>
							</div>

							<dl className="order-kv">
								<div className="order-kv__row">
									<dt>Method</dt>
									<dd>
										{
											PAYMENT_METHOD_LABELS[
												order.paymentMethod
											]
										}
									</dd>
								</div>
								<div className="order-kv__row">
									<dt>Amount</dt>
									<dd className="font-mono">
										{formatCurrency(order.total)}
									</dd>
								</div>
								<div className="order-kv__row">
									<dt>Last Updated</dt>
									<dd>
										<time dateTime={order.updatedAt}>
											{formatShortDate(order.updatedAt)}
										</time>
									</dd>
								</div>
							</dl>
						</section>

						<section
							className="order-card"
							aria-labelledby="order-notes-heading"
						>
							<div className="order-card__header">
								<div className="order-card__title-row">
									<FileText size={17} aria-hidden="true" />
									<h3 id="order-notes-heading">
										Order Notes
									</h3>
								</div>
							</div>

							<p className="order-notes-text">
								{order.notes ||
									'No special delivery or administrative notes recorded.'}
							</p>
						</section>
					</div>
				</div>

				<aside className="order-detail__sidebar">
					<OrderStatusPanel
						order={order}
						isUpdating={updateStatusMutation.isPending}
						onUpdateStatus={async (payload) => {
							await updateStatusMutation.mutateAsync({
								id: order.id,
								payload,
							});
						}}
					/>

					<OrderTrackingPanel
						order={order}
						isUpdating={updateTrackingMutation.isPending}
						onUpdateTracking={async (payload) => {
							await updateTrackingMutation.mutateAsync({
								id: order.id,
								payload,
							});
						}}
					/>
				</aside>
			</div>
		</div>
	);
}
