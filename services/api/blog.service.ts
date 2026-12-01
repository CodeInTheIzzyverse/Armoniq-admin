import { API_ENDPOINTS } from '@/constants/routes';
import { httpClient } from '@/services/api/http-client';
import type {
	BlogPostRecord,
	BlogPostsQueryParams,
	CreateBlogPostPayload,
	PaginatedResponse,
	UpdateBlogPostPayload,
} from '@/types/blog.types';

function cleanQuery(
	params: BlogPostsQueryParams = {},
): Record<string, string | number> {
	const cleaned: Record<string, string | number> = {};
	if (params.page !== undefined) {
		cleaned.page = params.page;
	}
	if (params.limit !== undefined) {
		cleaned.limit = Math.min(50, Math.max(1, params.limit));
	}
	if (params.status) {
		cleaned.status = params.status;
	}
	if (params.tag?.trim()) {
		cleaned.tag = params.tag.trim();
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

export const blogService = {
	async listAdmin(
		params: BlogPostsQueryParams = {},
	): Promise<PaginatedResponse<BlogPostRecord>> {
		const response = await httpClient.get<
			PaginatedResponse<BlogPostRecord>
		>(API_ENDPOINTS.BLOG_ADMIN, {
			params: cleanQuery(params),
		});
		return response.data;
	},

	async getByIdOrSlug(idOrSlug: string): Promise<BlogPostRecord> {
		const response = await httpClient.get<BlogPostRecord>(
			`${API_ENDPOINTS.BLOG}/${encodeURIComponent(idOrSlug)}`,
		);
		return response.data;
	},

	async create(payload: CreateBlogPostPayload): Promise<BlogPostRecord> {
		const response = await httpClient.post<BlogPostRecord>(
			API_ENDPOINTS.BLOG,
			payload,
		);
		return response.data;
	},

	async update(
		id: string,
		payload: UpdateBlogPostPayload,
	): Promise<BlogPostRecord> {
		const response = await httpClient.patch<BlogPostRecord>(
			`${API_ENDPOINTS.BLOG}/${encodeURIComponent(id)}`,
			payload,
		);
		return response.data;
	},

	async remove(id: string): Promise<void> {
		await httpClient.delete(
			`${API_ENDPOINTS.BLOG}/${encodeURIComponent(id)}`,
		);
	},
};
