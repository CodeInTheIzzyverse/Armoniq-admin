import { API_ENDPOINTS } from '@/constants/routes';
import { ApiClientError } from '@/services/api/api-error';
import { httpClient } from '@/services/api/http-client';
import type { ProductDetail } from '@/types/product.types';
import type {
	AdminReviewRecord,
	PaginatedResponse,
} from '@/types/review.types';

function isEndpointUnavailable(error: unknown): boolean {
	return (
		error instanceof ApiClientError &&
		(error.statusCode === 404 || error.statusCode === 405)
	);
}

export const reviewsService = {
	async listByProduct(
		productId: string,
		params?: { page?: number; limit?: number; rating?: number },
	): Promise<PaginatedResponse<AdminReviewRecord>> {
		const response = await httpClient.get<
			PaginatedResponse<AdminReviewRecord>
		>(
			`${API_ENDPOINTS.REVIEWS}/products/${encodeURIComponent(productId)}`,
			{ params: params ?? {} },
		);
		return response.data;
	},

	async listAllAdmin(
		products: readonly Pick<ProductDetail, 'id' | 'name' | 'slug'>[] = [],
	): Promise<AdminReviewRecord[]> {
		const productMap = new Map(
			products.map((product) => [product.id, product]),
		);

		try {
			const response = await httpClient.get<
				PaginatedResponse<AdminReviewRecord> | AdminReviewRecord[]
			>(`${API_ENDPOINTS.REVIEWS}/admin`, {
				params: { page: 1, limit: 100 },
			});
			const list = Array.isArray(response.data)
				? response.data
				: (response.data.data ?? []);
			return list.map((review) => {
				const product = productMap.get(review.productId);
				return {
					...review,
					productName: review.productName ?? product?.name,
					productSlug: review.productSlug ?? product?.slug,
				};
			});
		} catch (error) {
			if (!isEndpointUnavailable(error)) {
				throw error;
			}
		}

		// Graceful aggregation across products when GET /reviews/admin is not mounted
		if (products.length === 0) {
			return [];
		}

		const batchResults = await Promise.all(
			products.slice(0, 40).map(async (product) => {
				try {
					const page = await reviewsService.listByProduct(
						product.id,
						{ page: 1, limit: 50 },
					);
					return page.data.map((review) => ({
						...review,
						productName: product.name,
						productSlug: product.slug,
					}));
				} catch {
					return [] as AdminReviewRecord[];
				}
			}),
		);

		return batchResults.flat();
	},

	async moderate(
		id: string,
		isApproved: boolean,
	): Promise<AdminReviewRecord> {
		const response = await httpClient.patch<AdminReviewRecord>(
			`${API_ENDPOINTS.REVIEWS}/${encodeURIComponent(id)}/moderate`,
			{ isApproved },
		);
		return response.data;
	},

	async remove(id: string): Promise<void> {
		await httpClient.delete(
			`${API_ENDPOINTS.REVIEWS}/${encodeURIComponent(id)}`,
		);
	},
};
