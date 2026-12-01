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
	params?: BlogPostsQueryParams,
): Record<string, string | number> {
	const source = params ?? {};
	const cleaned: Record<string, string | number> = {};
	if (source.page !== undefined) {
		cleaned.page = source.page;
	}
	if (source.limit !== undefined) {
		cleaned.limit = Math.min(50, Math.max(1, source.limit));
	}
	if (source.status) {
		cleaned.status = source.status;
	}
	if (source.tag?.trim()) {
		cleaned.tag = source.tag.trim();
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

export const blogService = {
	async listAdmin(
		params?: BlogPostsQueryParams,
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
