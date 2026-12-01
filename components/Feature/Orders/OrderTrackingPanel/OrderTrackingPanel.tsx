'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info, Truck } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { ADMIN_PERMISSIONS } from '@/constants/permissions';
import {
	canUpdateOrderTracking,
	SHIPPING_CARRIER_PRESETS,
	willTrackingAdvanceToShipped,
} from '@/lib/order-lifecycle';
import {
	type UpdateOrderTrackingFormValues,
	updateOrderTrackingSchema,
} from '@/lib/validations/order.schema';
import { PermissionGate } from '@/components/Feature/Auth/PermissionGate';
import { Button } from '@/components/UI/Button/Button';
import type {
	AdminOrderDetail,
	UpdateOrderTrackingPayload,
} from '@/types/order.types';

export interface OrderTrackingPanelProps {
	order: AdminOrderDetail;
	isUpdating: boolean;
	onUpdateTracking: (payload: UpdateOrderTrackingPayload) => Promise<void>;
}

export function OrderTrackingPanel({
	order,
	isUpdating,
	onUpdateTracking,
}: OrderTrackingPanelProps) {
	const editable = canUpdateOrderTracking(order.status);
	const autoAdvances = willTrackingAdvanceToShipped(order.status);

	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors },
	} = useForm<UpdateOrderTrackingFormValues>({
		resolver: zodResolver(updateOrderTrackingSchema),
		defaultValues: {
			trackingNumber: order.trackingNumber ?? '',
			shippingCarrier: order.shippingCarrier ?? '',
		},
	});

	useEffect(() => {
		reset({
			trackingNumber: order.trackingNumber ?? '',
			shippingCarrier: order.shippingCarrier ?? '',
		});
	}, [order.id, order.trackingNumber, order.shippingCarrier, reset]);

	const currentCarrier =
		useWatch({ control, name: 'shippingCarrier' }) ?? '';

	const handleFormSubmit = async (values: UpdateOrderTrackingFormValues) => {
		await onUpdateTracking({
			trackingNumber: values.trackingNumber.trim(),
			...(values.shippingCarrier?.trim()
				? { shippingCarrier: values.shippingCarrier.trim() }
				: {}),
		});
	};

	return (
		<section
			className="order-panel"
			aria-labelledby="order-tracking-panel-heading"
		>
			<div className="order-panel__header">
				<div className="order-panel__title-row">
					<Truck size={17} aria-hidden="true" />
					<h3 id="order-tracking-panel-heading">
						Shipping &amp; Tracking
					</h3>
				</div>
				{order.trackingNumber && (
					<span className="order-panel__badge font-mono">
						{order.trackingNumber}
					</span>
				)}
			</div>

			{!editable ? (
				<p className="order-panel__muted">
					Tracking numbers cannot be assigned to cancelled orders.
				</p>
			) : (
				<PermissionGate
					permission={ADMIN_PERMISSIONS.ORDERS_MANAGE}
					fallback={
						<p className="order-panel__muted">
							{order.trackingNumber
								? `Tracking ${order.trackingNumber}${order.shippingCarrier ? ` (${order.shippingCarrier})` : ''}`
								: 'No tracking number assigned yet.'}
						</p>
					}
				>
					<form
						className="order-panel__form"
						onSubmit={handleSubmit(handleFormSubmit)}
						noValidate
					>
						{autoAdvances && (
							<div className="order-panel__notice order-panel__notice--info">
								<Info size={15} aria-hidden="true" />
								<span>
									Saving a tracking number automatically
									advances this order to{' '}
									<strong>Shipped</strong>.
								</span>
							</div>
						)}

						<div className="order-panel__field">
							<label
								htmlFor="order-tracking-number"
								className="order-panel__label"
							>
								Tracking Number *
							</label>
							<input
								id="order-tracking-number"
								type="text"
								className="order-panel__input font-mono"
								placeholder="e.g. TRK-982347102"
								maxLength={100}
								{...register('trackingNumber')}
							/>
							{errors.trackingNumber && (
								<span
									className="order-panel__error"
									role="alert"
								>
									{errors.trackingNumber.message}
								</span>
							)}
						</div>

						<div className="order-panel__field">
							<label
								htmlFor="order-shipping-carrier"
								className="order-panel__label"
							>
								Shipping Carrier
							</label>
							<input
								id="order-shipping-carrier"
								type="text"
								className="order-panel__input"
								placeholder="e.g. Servientrega, DHL Express"
								maxLength={100}
								{...register('shippingCarrier')}
							/>
							{errors.shippingCarrier && (
								<span
									className="order-panel__error"
									role="alert"
								>
									{errors.shippingCarrier.message}
								</span>
							)}

							<div
								className="order-panel__presets"
								aria-label="Quick carrier presets"
							>
								{SHIPPING_CARRIER_PRESETS.map((carrier) => {
									const active = currentCarrier === carrier;
									return (
										<button
											key={carrier}
											type="button"
											className={`order-panel__preset-btn ${active ? 'order-panel__preset-btn--active' : ''}`}
											onClick={() =>
												setValue(
													'shippingCarrier',
													carrier,
													{ shouldValidate: true },
												)
											}
										>
											{carrier}
										</button>
									);
								})}
							</div>
						</div>

						<Button
							type="submit"
							variant="secondary"
							size="sm"
							fullWidth
							loading={isUpdating}
						>
							{order.trackingNumber
								? 'Update Tracking'
								: 'Save Tracking Number'}
						</Button>
					</form>
				</PermissionGate>
			)}
		</section>
	);
}
