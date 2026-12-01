import { API_ENDPOINTS } from '@/constants/routes';
import { httpClient } from '@/services/api/http-client';
import type {
	StoreSettingsRecord,
	UpdateStoreSettingsPayload,
} from '@/types/settings.types';

export const settingsService = {
	async get(): Promise<StoreSettingsRecord> {
		const response = await httpClient.get<StoreSettingsRecord>(
			API_ENDPOINTS.SETTINGS,
		);
		return response.data;
	},

	async update(
		payload: UpdateStoreSettingsPayload,
	): Promise<StoreSettingsRecord> {
		const response = await httpClient.patch<StoreSettingsRecord>(
			API_ENDPOINTS.SETTINGS,
			payload,
		);
		return response.data;
	},
};
