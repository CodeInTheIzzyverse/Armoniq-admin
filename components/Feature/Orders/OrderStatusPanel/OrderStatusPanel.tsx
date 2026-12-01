'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CheckCircle2, GitCommitHorizontal } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import {
	getAllowedOrderTransitions,
	isTerminalOrderStatus,
	ORDER_STATUS_META,
} from '@/lib/order-lifecycle';
import {
	type UpdateOrderStatusFormValues,
	updateOrderStatusSchema,
} from '@/lib/validations/order.schema';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { Button } from '@/components/UI/Button/Button';
import { ConfirmDialog } from '@/components/UI/ConfirmDialog/ConfirmDialog';
import { StatusBadge } from '@/components/UI/StatusBadge/StatusBadge';
import type {
	AdminOrderDetail,
	OrderStatus,
	UpdateOrderStatusPayload,
} from '@/types/order.types';

export interface OrderStatusPanelProps {
	order: AdminOrderDetail;
	isUpdating: boolean;
	onUpdateStatus: (payload: UpdateOrderStatusPayload) => Promise<void>;
}

export function OrderStatusPanel({
	order,
	isUpdating,
	onUpdateStatus,
}: OrderStatusPanelProps) {
	const allowedNext = getAllowedOrderTransitions(order.status);
	const isTerminal = isTerminalOrderStatus(order.status);
	const defaultNext = allowedNext[0] ?? order.status;
	const [pendingCancel, setPendingCancel] =
		useState<UpdateOrderStatusPayload | null>(null);

	const {
		control,
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<UpdateOrderStatusFormValues>({
		resolver: zodResolver(updateOrderStatusSchema),
		defaultValues: {
			status: defaultNext,
			notes: '',
		},
	});

	useEffect(() => {
		reset({
			status: allowedNext[0] ?? order.status,
			notes: '',
		});
	}, [order.id, order.status, reset, allowedNext.length]); // eslint-disable-line react-hooks/exhaustive-deps

	const selectedStatus = useWatch({ control, name: 'status' });
	const currentMeta = ORDER_STATUS_META[order.status];

	const handleFormSubmit = async (values: UpdateOrderStatusFormValues) => {
		const payload: UpdateOrderStatusPayload = {
			status: values.status as OrderStatus,
			...(values.notes?.trim() ? { notes: values.notes.trim() } : {}),
		};
		if (payload.status === 'CANCELLED') {
			setPendingCancel(payload);
			return;
		}
		await onUpdateStatus(payload);
		reset({ status: allowedNext[0] ?? order.status, notes: '' });
	};

	const handleConfirmCancel = async () => {
		if (!pendingCancel) {
			return;
		}
		await onUpdateStatus(pendingCancel);
		setPendingCancel(null);
	};

	return (
		<section
			className="order-panel"
			aria-labelledby="order-status-panel-heading"
		>
			<div className="order-panel__header">
				<div className="order-panel__title-row">
					<GitCommitHorizontal size={17} aria-hidden="true" />
					<h3 id="order-status-panel-heading">Order Lifecycle</h3>
				</div>
				<StatusBadge
					label={currentMeta.label}
					tone={currentMeta.tone}
				/>
			</div>

			<p className="order-panel__description">
				{currentMeta.description}
			</p>

			{isTerminal ? (
				<div
					className={`order-panel__notice ${order.status === 'CANCELLED' ? 'order-panel__notice--danger' : 'order-panel__notice--success'}`}
					role="status"
				>
					{order.status === 'CANCELLED' ? (
						<AlertTriangle size={16} aria-hidden="true" />
					) : (
						<CheckCircle2 size={16} aria-hidden="true" />
					)}
					<span>
						{order.status === 'DELIVERED'
							? 'This order reached its final delivered state and cannot transition further.'
							: 'This order is cancelled. Inventory has been restored and no further transitions are allowed.'}
					</span>
				</div>
			) : (
				<PermissionGate
					permission={ADMIN_PERMISSIONS.ORDERS_MANAGE}
					fallback={
						<p className="order-panel__muted">
							You have read-only access to order status
							transitions.
						</p>
					}
				>
					<form
						className="order-panel__form"
						onSubmit={handleSubmit(handleFormSubmit)}
						noValidate
					>
						<div className="order-panel__field">
							<label
								htmlFor="order-next-status"
								className="order-panel__label"
							>
								Next Status Transition
							</label>
							<select
								id="order-next-status"
								className="order-panel__select"
								{...register('status')}
							>
								{allowedNext.map((status) => (
									<option key={status} value={status}>
										{ORDER_STATUS_META[status].label}
									</option>
								))}
							</select>
							{errors.status && (
								<span
									className="order-panel__error"
									role="alert"
								>
									{errors.status.message}
								</span>
							)}
						</div>

						{selectedStatus === 'DELIVERED' &&
							order.paymentMethod === 'CASH_ON_DELIVERY' &&
							order.paymentStatus === 'PENDING' && (
								<p className="order-panel__hint">
									Marking a Cash on Delivery order as
									Delivered automatically completes its
									payment status.
								</p>
							)}

						{selectedStatus === 'CANCELLED' && (
							<div className="order-panel__notice order-panel__notice--danger">
								<AlertTriangle size={15} aria-hidden="true" />
								<span>
									Cancelling will automatically restore
									reserved product inventory.
								</span>
							</div>
						)}

						<div className="order-panel__field">
							<label
								htmlFor="order-status-notes"
								className="order-panel__label"
							>
								{selectedStatus === 'CANCELLED'
									? 'Cancellation Reason (optional)'
									: 'Transition Note (optional)'}
							</label>
							<textarea
								id="order-status-notes"
								className="order-panel__textarea"
								rows={3}
								maxLength={500}
								placeholder={
									selectedStatus === 'CANCELLED'
										? 'Reason for cancelling this order...'
										: 'Add an internal fulfillment note...'
								}
								{...register('notes')}
							/>
							{errors.notes && (
								<span
									className="order-panel__error"
									role="alert"
								>
									{errors.notes.message}
								</span>
							)}
						</div>

						<Button
							type="submit"
							variant={
								selectedStatus === 'CANCELLED'
									? 'danger'
									: 'primary'
							}
							size="sm"
							fullWidth
							loading={isUpdating}
						>
							{selectedStatus === 'CANCELLED'
								? 'Cancel Order'
								: `Update to ${ORDER_STATUS_META[selectedStatus as OrderStatus]?.label ?? selectedStatus}`}
						</Button>
					</form>
				</PermissionGate>
			)}

			<ConfirmDialog
				open={Boolean(pendingCancel)}
				title="Cancel this order?"
				description="Cancelling this order is permanent and will immediately restore product stock quantities. Are you sure you want to proceed?"
				confirmLabel="Confirm Cancellation"
				cancelLabel="Keep Order"
				variant="danger"
				loading={isUpdating}
				onClose={() => setPendingCancel(null)}
				onConfirm={() => void handleConfirmCancel()}
			/>
		</section>
	);
}
