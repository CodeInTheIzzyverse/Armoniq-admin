import { API_ENDPOINTS } from '@/constants/routes';
import type { MessageResponse } from '@/types/auth.types';
import type {
	CategoryRecord,
	PaginatedResponse,
} from '@/types/dashboard.types';
import type {
	CreateProductPayload,
	ProductDetail,
	ProductsQueryParams,
	SubcategoryRecord,
	UpdateProductPayload,
} from '@/types/product.types';
import { httpClient } from './http-client';

function cleanQueryParams(
	params: ProductsQueryParams,
): Record<string, string | number | boolean> {
	const cleaned: Record<string, string | number | boolean> = {};
	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null || value === '') {
			continue;
		}
		cleaned[key] = value as string | number | boolean;
	}
	return cleaned;
}

export const productsService = {
	async list(
		params?: ProductsQueryParams,
	): Promise<PaginatedResponse<ProductDetail>> {
		const { data } = await httpClient.get<PaginatedResponse<ProductDetail>>(
			API_ENDPOINTS.PRODUCTS,
			{ params: cleanQueryParams(params ?? {}) },
		);
		return data;
	},

	async getById(id: string): Promise<ProductDetail> {
		const { data } = await httpClient.get<ProductDetail>(
			`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
		);
		return data;
	},

	async create(payload: CreateProductPayload): Promise<ProductDetail> {
		const { data } = await httpClient.post<ProductDetail>(
			API_ENDPOINTS.PRODUCTS,
			payload,
		);
		return data;
	},

	async update(
		id: string,
		payload: UpdateProductPayload,
	): Promise<ProductDetail> {
		const { data } = await httpClient.patch<ProductDetail>(
			`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
			payload,
		);
		return data;
	},

	async remove(id: string, hard: boolean = false): Promise<MessageResponse> {
		const { data } = await httpClient.delete<MessageResponse>(
			`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}`,
			{
				params: hard ? { hard: true } : undefined,
			},
		);
		return data;
	},

	async setFeatured(
		id: string,
		isFeatured: boolean,
	): Promise<ProductDetail> {
		const { data } = await httpClient.patch<ProductDetail>(
			`${API_ENDPOINTS.PRODUCTS}/${encodeURIComponent(id)}/featured`,
			{ isFeatured },
		);
		return data;
	},

	async getCategories(): Promise<CategoryRecord[]> {
		const { data } = await httpClient.get<CategoryRecord[]>(
			API_ENDPOINTS.CATEGORIES,
			{ params: { activeOnly: false } },
		);
		return data;
	},

	async getSubcategoriesByCategory(
		categoryId: string,
	): Promise<SubcategoryRecord[]> {
		const { data } = await httpClient.get<SubcategoryRecord[]>(
			`${API_ENDPOINTS.CATEGORIES}/${encodeURIComponent(categoryId)}/subcategories`,
		);
		return data;
	},
};
