import { API_ENDPOINTS } from '@/constants/routes';
import type { PaginatedResponse } from '@/types/dashboard.types';
import type {
	CreateSlidePayload,
	SlideRecord,
	SlidesQueryParams,
	UpdateSlidePayload,
} from '@/types/marketing.types';
import { httpClient } from './http-client';

const DEFAULT_SLIDE_PARAMS: SlidesQueryParams = { page: 1, limit: 100 };

export const slidesService = {
	async list(
		params: SlidesQueryParams = DEFAULT_SLIDE_PARAMS,
	): Promise<PaginatedResponse<SlideRecord>> {
		const { data } = await httpClient.get<PaginatedResponse<SlideRecord>>(
			API_ENDPOINTS.SLIDES,
			{ params },
		);
		return data;
	},

	async getById(id: string): Promise<SlideRecord> {
		const { data } = await httpClient.get<SlideRecord>(
			`${API_ENDPOINTS.SLIDES}/${encodeURIComponent(id)}`,
		);
		return data;
	},

	async create(payload: CreateSlidePayload): Promise<SlideRecord> {
		const { data } = await httpClient.post<SlideRecord>(
			API_ENDPOINTS.SLIDES,
			payload,
		);
		return data;
	},

	async update(
		id: string,
		payload: UpdateSlidePayload,
	): Promise<SlideRecord> {
		const { data } = await httpClient.patch<SlideRecord>(
			`${API_ENDPOINTS.SLIDES}/${encodeURIComponent(id)}`,
			payload,
		);
		return data;
	},

	async remove(id: string): Promise<void> {
		await httpClient.delete(
			`${API_ENDPOINTS.SLIDES}/${encodeURIComponent(id)}`,
		);
	},
};
