import { z } from 'zod';

const ORDER_STATUS_VALUES = [
	'PENDING',
	'CONFIRMED',
	'PROCESSING',
	'SHIPPED',
	'DELIVERED',
	'CANCELLED',
] as const;

export const updateOrderStatusSchema = z.object({
	status: z.enum(ORDER_STATUS_VALUES, {
		message: 'Select a valid next order status.',
	}),
	notes: z
		.string()
		.trim()
		.max(500, 'Notes cannot exceed 500 characters.')
		.optional()
		.or(z.literal('')),
});

export const updateOrderTrackingSchema = z.object({
	trackingNumber: z
		.string()
		.trim()
		.min(3, 'Tracking number must be at least 3 characters.')
		.max(100, 'Tracking number cannot exceed 100 characters.')
		.regex(
			/^[A-Za-z0-9\-_.\s]+$/,
			'Tracking number may only contain letters, numbers, spaces, hyphens, dots, or underscores.',
		),
	shippingCarrier: z
		.string()
		.trim()
		.max(100, 'Shipping carrier cannot exceed 100 characters.')
		.optional()
		.or(z.literal('')),
});

export type UpdateOrderStatusFormValues = z.output<
	typeof updateOrderStatusSchema
>;
export type UpdateOrderTrackingFormValues = z.output<
	typeof updateOrderTrackingSchema
>;
