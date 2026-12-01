import type {
	OrderCustomer,
	OrderItem,
	OrderRecord,
	OrderStatus,
	PaginatedResponse,
	PaymentMethod,
	PaymentStatus,
} from '@/types/dashboard.types';

export type {
	OrderCustomer,
	OrderItem,
	OrderStatus,
	PaginatedResponse,
	PaymentMethod,
	PaymentStatus,
};

export interface OrderShippingAddress {
	name: string;
	address: string;
	details?: string;
	city: string;
	state: string;
	country: string;
	postalCode?: string;
	latitude?: number;
	longitude?: number;
}

export interface AdminOrderDetail extends OrderRecord {
	shippingAddress?: OrderShippingAddress;
}

export type OrderSortBy = 'createdAt' | 'total' | 'status';
export type OrderSortOrder = 'asc' | 'desc';

export interface OrdersQueryParams {
	page?: number;
	limit?: number;
	status?: OrderStatus;
	paymentStatus?: PaymentStatus;
	paymentMethod?: PaymentMethod;
	userId?: string;
	search?: string;
	sortBy?: OrderSortBy;
	sortOrder?: OrderSortOrder;
}

export interface OrdersFilterCriteria {
	search?: string;
	customer?: string;
	dateFrom?: string;
	dateTo?: string;
}

export interface UpdateOrderStatusPayload {
	status: OrderStatus;
	notes?: string;
}

export interface UpdateOrderTrackingPayload {
	trackingNumber: string;
	shippingCarrier?: string;
}

export interface CancelOrderPayload {
	reason?: string;
}

export interface OrderSummaryMetrics {
	totalOrders: number;
	pendingCount: number;
	inFulfillmentCount: number;
	deliveredCount: number;
	cancelledCount: number;
	visibleRevenue: number;
}
