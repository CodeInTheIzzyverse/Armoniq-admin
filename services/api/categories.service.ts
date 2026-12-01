import { API_ENDPOINTS } from '@/constants/routes';
import type { MessageResponse } from '@/types/auth.types';
import type {
	CreateCategoryPayload,
	CreateSubcategoryPayload,
	UpdateCategoryPayload,
	UpdateSubcategoryPayload,
} from '@/types/category.types';
import type { CategoryRecord } from '@/types/dashboard.types';
import type { SubcategoryRecord } from '@/types/product.types';
import { httpClient } from './http-client';

export const categoriesService = {
	async listCategories(): Promise<CategoryRecord[]> {
		const { data } = await httpClient.get<CategoryRecord[]>(
			API_ENDPOINTS.CATEGORIES,
			{ params: { activeOnly: false } },
		);
		return data;
	},

	async getCategoryById(id: string): Promise<CategoryRecord> {
		const { data } = await httpClient.get<CategoryRecord>(
			`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`,
		);
		return data;
	},

	async createCategory(
		payload: CreateCategoryPayload,
	): Promise<CategoryRecord> {
		const { data } = await httpClient.post<CategoryRecord>(
			API_ENDPOINTS.CATEGORIES,
			payload,
		);
		return data;
	},

	async updateCategory(
		id: string,
		payload: UpdateCategoryPayload,
	): Promise<CategoryRecord> {
		const { data } = await httpClient.patch<CategoryRecord>(
			`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`,
			payload,
		);
		return data;
	},

	async deleteCategory(id: string): Promise<MessageResponse> {
		const { data } = await httpClient.delete<MessageResponse>(
			`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(id)}`,
		);
		return data;
	},

	async listAllSubcategories(): Promise<SubcategoryRecord[]> {
		const { data } = await httpClient.get<SubcategoryRecord[]>(
			API_ENDPOINTS.SUBCATEGORIES_ALL,
		);
		return data;
	},

	async createSubcategory(
		payload: CreateSubcategoryPayload,
	): Promise<SubcategoryRecord> {
		const { data } = await httpClient.post<SubcategoryRecord>(
			`${API_ENDPOINTS.CATEGORIES}/subcategories`,
			payload,
		);
		return data;
	},

	async updateSubcategory(
		id: string,
		payload: UpdateSubcategoryPayload,
	): Promise<SubcategoryRecord> {
		const { data } = await httpClient.patch<SubcategoryRecord>(
			`${API_ENDPOINTS.CATEGORIES}/subcategories/${encodeURIComponent(id)}`,
			payload,
		);
		return data;
	},

	async deleteSubcategory(id: string): Promise<MessageResponse> {
		const { data } = await httpClient.delete<MessageResponse>(
			`${API_ENDPOINTS.CATEGORIES}/subcategories/${encodeURIComponent(id)}`,
		);
		return data;
	},
};
