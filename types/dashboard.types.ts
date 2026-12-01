import type { UserRole } from './auth.types';

export type OrderStatus =
	| 'PENDING'
	| 'CONFIRMED'
	| 'PROCESSING'
	| 'SHIPPED'
	| 'DELIVERED'
	| 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'WOMPI';

export type DashboardTimeRange = '7d' | '30d' | '90d' | 'all';

export interface PaginationMeta {
	page: number;
	limit: number;
	total: number;
	pages: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: PaginationMeta;
}

export interface OrderItem {
	productId: string;
	name: string;
	price: number;
	quantity: number;
	image?: string;
	subtotal: number;
}

export interface OrderCustomer {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	phone?: string;
}

export interface OrderRecord {
	id: string;
	userId: string;
	customer?: OrderCustomer;
	items: OrderItem[];
	subtotal: number;
	shippingCost: number;
	total: number;
	status: OrderStatus;
	paymentMethod: PaymentMethod;
	paymentStatus: PaymentStatus;
	trackingNumber?: string;
	shippingCarrier?: string;
	notes?: string;
	cancelledReason?: string;
	createdAt: string;
	updatedAt: string;
}

export interface ProductImage {
	url: string;
	publicId?: string;
	alt?: string;
}

export interface ProductRecord {
	id: string;
	name: string;
	slug: string;
	description?: string;
	price: number;
	stock: number;
	images: ProductImage[];
	categoryId: string;
	subcategoryId?: string;
	rating: number;
	reviewCount: number;
	isFeatured: boolean;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface CategoryRecord {
	id: string;
	name: string;
	slug: string;
	description?: string;
	image?: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface AdminUserRecord {
	id: string;
	role: UserRole;
	firstName: string;
	lastName: string;
	email: string;
	phone?: string;
	avatar?: string;
	isActive: boolean;
	isEmailVerified: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface SalesStatsSummary {
	totalRevenue: number;
	paidRevenue: number;
	averageOrderValue: number;
	totalOrders: number;
	ordersInRange: number;
	pendingOrders: number;
	activeFulfillmentOrders: number;
	deliveredOrders: number;
	cancelledOrders: number;
	fulfillmentRate: number;
	totalCustomers: number;
	activeCustomers: number;
	verifiedCustomers: number;
}

export interface OrderStatusBreakdownItem {
	status: OrderStatus;
	label: string;
	count: number;
	share: number;
	color: string;
}

export interface SalesTrendPoint {
	key: string;
	label: string;
	revenue: number;
	orders: number;
}

export interface CategoryInventoryPoint {
	categoryId: string;
	categoryName: string;
	productCount: number;
	stockUnits: number;
}

export interface ProductOverviewSummary {
	totalProducts: number;
	activeProducts: number;
	featuredProducts: number;
	inStockCount: number;
	lowStockCount: number;
	outOfStockCount: number;
	totalInventoryUnits: number;
	inventoryValue: number;
	averageRating: number;
	lowStockProducts: ProductRecord[];
	featuredItems: ProductRecord[];
}
