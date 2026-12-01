'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { formatOrderCode } from '@/lib/formatters';
import { ORDER_STATUS_META } from '@/lib/order-lifecycle';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { ordersService } from '@/services/api/orders.service';
import { useUiStore } from '@/store/ui.store';
import type {
	AdminOrderDetail,
	OrdersQueryParams,
	UpdateOrderStatusPayload,
	UpdateOrderTrackingPayload,
} from '@/types/order.types';

export function useAdminOrders(params?: OrdersQueryParams) {
	const query = params ?? {};
	return useQuery({
		queryKey: QUERY_KEYS.orders.list(query as Record<string, unknown>),
		queryFn: () => ordersService.listAdmin(query),
		placeholderData: keepPreviousData,
		staleTime: 20_000,
	});
}

export function useOrderDetail(id: string | null) {
	return useQuery({
		queryKey: QUERY_KEYS.orders.detail(id ?? ''),
		queryFn: () => ordersService.getById(id!),
		enabled: Boolean(id),
		staleTime: 20_000,
	});
}

export function useUpdateOrderStatus() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateOrderStatusPayload;
		}) => ordersService.updateStatus(id, payload),
		onSuccess: (updated: AdminOrderDetail) => {
			queryClient.setQueryData(
				QUERY_KEYS.orders.detail(updated.id),
				updated,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.orders.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			const statusLabel = ORDER_STATUS_META[updated.status].label;
			addToast({
				variant: 'success',
				title: 'Order status updated',
				description: `Order ${formatOrderCode(updated.id)} is now ${statusLabel}.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to update order status',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not transition the order status. Please try again.',
			});
		},
	});
}

export function useUpdateOrderTracking() {
	const queryClient = useQueryClient();
	const addToast = useUiStore((state) => state.addToast);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: UpdateOrderTrackingPayload;
		}) => ordersService.updateTracking(id, payload),
		onSuccess: (updated: AdminOrderDetail) => {
			queryClient.setQueryData(
				QUERY_KEYS.orders.detail(updated.id),
				updated,
			);
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.orders.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.dashboard.all,
			});
			const carrierSuffix = updated.shippingCarrier
				? ` via ${updated.shippingCarrier}`
				: '';
			addToast({
				variant: 'success',
				title: 'Tracking information saved',
				description: `Order ${formatOrderCode(updated.id)} tracking set to ${updated.trackingNumber}${carrierSuffix}.`,
			});
		},
		onError: (error) => {
			addToast({
				variant: 'error',
				title: 'Failed to update tracking number',
				description:
					error instanceof ApiClientError
						? error.message
						: 'Could not save shipping tracking details. Please try again.',
			});
		},
	});
}
