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
	params: OrdersQueryParams = {},
): Record<string, string | number> {
	const cleaned: Record<string, string | number> = {};
	if (params.page !== undefined) {
		cleaned.page = params.page;
	}
	if (params.limit !== undefined) {
		cleaned.limit = params.limit;
	}
	if (params.status) {
		cleaned.status = params.status;
	}
	if (params.paymentStatus) {
		cleaned.paymentStatus = params.paymentStatus;
	}
	if (params.paymentMethod) {
		cleaned.paymentMethod = params.paymentMethod;
	}
	if (params.userId?.trim()) {
		cleaned.userId = params.userId.trim();
	}
	if (params.search?.trim()) {
		cleaned.search = params.search.trim();
	}
	if (params.sortBy) {
		cleaned.sortBy = params.sortBy;
	}
	if (params.sortOrder) {
		cleaned.sortOrder = params.sortOrder;
	}
	return cleaned;
}

export const ordersService = {
	async listAdmin(
		params: OrdersQueryParams = {},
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
		payload: CancelOrderPayload = {},
	): Promise<AdminOrderDetail> {
		const body: CancelOrderPayload = payload.reason?.trim()
			? { reason: payload.reason.trim() }
			: {};
		const response = await httpClient.patch<AdminOrderDetail>(
			`${API_ENDPOINTS.ORDERS}/${encodeURIComponent(id)}/cancel`,
			body,
		);
		return response.data;
	},
};
