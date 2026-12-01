import { API_ENDPOINTS } from '@/constants/routes';
import { httpClient } from '@/services/api/http-client';
import type {
	AdminOrderDetail,
	CancelOrderPayload,
	OrdersQueryParams,
	PaginatedResponse,
	UpdateOrderStatusPayload,
	UpdateOrderTrackingPayload,
} from '@/types/order.types';

function cleanQueryParams(
	params?: OrdersQueryParams,
): Record<string, string | number> {
	const source = params ?? {};
	const cleaned: Record<string, string | number> = {};
	if (source.page !== undefined) {
		cleaned.page = source.page;
	}
	if (source.limit !== undefined) {
		cleaned.limit = source.limit;
	}
	if (source.status) {
		cleaned.status = source.status;
	}
	if (source.paymentStatus) {
		cleaned.paymentStatus = source.paymentStatus;
	}
	if (source.paymentMethod) {
		cleaned.paymentMethod = source.paymentMethod;
	}
	if (source.userId?.trim()) {
		cleaned.userId = source.userId.trim();
	}
	if (source.search?.trim()) {
		cleaned.search = source.search.trim();
	}
	if (source.sortBy) {
		cleaned.sortBy = source.sortBy;
	}
	if (source.sortOrder) {
		cleaned.sortOrder = source.sortOrder;
	}
	return cleaned;
}

export const ordersService = {
	async listAdmin(
		params?: OrdersQueryParams,
	): Promise<PaginatedResponse<AdminOrderDetail>> {
		const response = await httpClient.get<
			PaginatedResponse<AdminOrderDetail>
		>(API_ENDPOINTS.ORDERS_ADMIN, {
			params: cleanQueryParams(params),
		});
		return response.data;
	},

	async getById(id: string): Promise<AdminOrderDetail> {
		const response = await httpClient.get<AdminOrderDetail>(
			`${API_ENDPOINTS.ORDERS}/${encodeURIComponent(id)}`,
		);
		return response.data;
	},

	async updateStatus(
		id: string,
		payload: UpdateOrderStatusPayload,
	): Promise<AdminOrderDetail> {
		const body: UpdateOrderStatusPayload = {
			status: payload.status,
			...(payload.notes?.trim() ? { notes: payload.notes.trim() } : {}),
		};
		const response = await httpClient.patch<AdminOrderDetail>(
			`${API_ENDPOINTS.ORDERS}/${encodeURIComponent(id)}/status`,
			body,
		);
		return response.data;
	},

	async updateTracking(
		id: string,
		payload: UpdateOrderTrackingPayload,
	): Promise<AdminOrderDetail> {
		const body: UpdateOrderTrackingPayload = {
			trackingNumber: payload.trackingNumber.trim(),
			...(payload.shippingCarrier?.trim()
				? { shippingCarrier: payload.shippingCarrier.trim() }
				: {}),
		};
		const response = await httpClient.patch<AdminOrderDetail>(
			`${API_ENDPOINTS.ORDERS}/${encodeURIComponent(id)}/tracking`,
			body,
		);
		return response.data;
	},

	async cancel(
		id: string,
		payload?: CancelOrderPayload,
	): Promise<AdminOrderDetail> {
		const body: CancelOrderPayload = payload?.reason?.trim()
			? { reason: payload.reason.trim() }
			: {};
		const response = await httpClient.patch<AdminOrderDetail>(
			`${API_ENDPOINTS.ORDERS}/${encodeURIComponent(id)}/cancel`,
			body,
		);
		return response.data;
	},
};
