import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINTS } from '@/constants/routes';
import { dashboardService } from '@/services/api/dashboard.service';
import { httpClient } from '@/services/api/http-client';

describe('dashboardService', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('calls the expected backend endpoints and query parameters', async () => {
		const getSpy = vi.spyOn(httpClient, 'get').mockResolvedValue({
			data: { data: [], meta: { total: 0 } },
		});

		await dashboardService.getOrders(50);
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.ORDERS_ADMIN, {
			params: {
				page: 1,
				limit: 50,
				sortBy: 'createdAt',
				sortOrder: 'desc',
			},
		});

		await dashboardService.getProducts(40);
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.PRODUCTS, {
			params: {
				page: 1,
				limit: 40,
				sortBy: 'createdAt',
				sortOrder: 'desc',
			},
		});

		await dashboardService.getCategories();
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES, {
			params: { activeOnly: false },
		});

		await dashboardService.getUsers(30);
		expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.USERS.BASE, {
			params: { page: 1, limit: 30 },
		});
	});
});
