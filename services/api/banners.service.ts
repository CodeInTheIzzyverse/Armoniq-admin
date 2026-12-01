import { API_ENDPOINTS } from '@/constants/routes';
import type { PaginatedResponse } from '@/types/dashboard.types';
import type {
	BannerRecord,
	BannersQueryParams,
	CreateBannerPayload,
	UpdateBannerPayload,
} from '@/types/marketing.types';
import { httpClient } from './http-client';

const DEFAULT_BANNER_PARAMS: BannersQueryParams = { page: 1, limit: 100 };

export const bannersService = {
	async list(
		params: BannersQueryParams = DEFAULT_BANNER_PARAMS,
	): Promise<PaginatedResponse<BannerRecord>> {
		const { data } = await httpClient.get<PaginatedResponse<BannerRecord>>(
			API_ENDPOINTS.BANNERS,
			{ params },
		);
		return data;
	},

	async getById(id: string): Promise<BannerRecord> {
		const { data } = await httpClient.get<BannerRecord>(
			`${API_ENDPOINTS.BANNERS}/${encodeURIComponent(id)}`,
		);
		return data;
	},

	async create(payload: CreateBannerPayload): Promise<BannerRecord> {
		const { data } = await httpClient.post<BannerRecord>(
			API_ENDPOINTS.BANNERS,
			payload,
		);
		return data;
	},

	async update(
		id: string,
		payload: UpdateBannerPayload,
	): Promise<BannerRecord> {
		const { data } = await httpClient.patch<BannerRecord>(
			`${API_ENDPOINTS.BANNERS}/${encodeURIComponent(id)}`,
			payload,
		);
		return data;
	},

	async remove(id: string): Promise<void> {
		await httpClient.delete(
			`${API_ENDPOINTS.BANNERS}/${encodeURIComponent(id)}`,
		);
	},
};
