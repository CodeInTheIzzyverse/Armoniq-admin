import { API_ENDPOINTS } from '@/constants/routes';
import type {
	AdminUserRecord,
	CategoryRecord,
	OrderRecord,
	PaginatedResponse,
	ProductRecord,
} from '@/types/dashboard.types';
import { httpClient } from './http-client';

const DASHBOARD_BATCH_LIMIT = 100;

export const dashboardService = {
	async getOrders(
		limit: number = DASHBOARD_BATCH_LIMIT,
	): Promise<PaginatedResponse<OrderRecord>> {
		const { data } = await httpClient.get<PaginatedResponse<OrderRecord>>(
			API_ENDPOINTS.ORDERS_ADMIN,
			{
				params: {
					page: 1,
					limit,
					sortBy: 'createdAt',
					sortOrder: 'desc',
				},
			},
		);
		return data;
	},

	async getProducts(
		limit: number = DASHBOARD_BATCH_LIMIT,
	): Promise<PaginatedResponse<ProductRecord>> {
		const { data } = await httpClient.get<PaginatedResponse<ProductRecord>>(
			API_ENDPOINTS.PRODUCTS,
			{
				params: {
					page: 1,
					limit,
					sortBy: 'createdAt',
					sortOrder: 'desc',
				},
			},
		);
		return data;
	},

	async getCategories(): Promise<CategoryRecord[]> {
		const { data } = await httpClient.get<CategoryRecord[]>(
			API_ENDPOINTS.CATEGORIES,
			{
				params: { activeOnly: false },
			},
		);
		return data;
	},

	async getUsers(
		limit: number = DASHBOARD_BATCH_LIMIT,
	): Promise<PaginatedResponse<AdminUserRecord>> {
		const { data } = await httpClient.get<
			PaginatedResponse<AdminUserRecord>
		>(API_ENDPOINTS.USERS.BASE, {
			params: {
				page: 1,
				limit,
			},
		});
		return data;
	},
};
