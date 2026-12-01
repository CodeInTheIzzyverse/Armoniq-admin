import { API_ENDPOINTS } from '@/constants/routes';
import { ApiClientError } from '@/services/api/api-error';
import { httpClient } from '@/services/api/http-client';
import type {
	AdminUserRecord,
	LoginAttemptRecord,
	LoginAttemptsQueryParams,
	LoginAttemptsResult,
	PaginatedResponse,
	UpdateUserPayload,
	UserSavedAddress,
	UsersQueryParams,
} from '@/types/user.types';

function isEndpointUnavailable(error: unknown): boolean {
	return (
		error instanceof ApiClientError &&
		(error.statusCode === 404 || error.statusCode === 405)
	);
}

export const usersService = {
	async list(
		params?: UsersQueryParams,
	): Promise<PaginatedResponse<AdminUserRecord>> {
		const source = params ?? {};
		const cleaned: Record<string, number> = {};
		if (source.page !== undefined) {
			cleaned.page = source.page;
		}
		if (source.limit !== undefined) {
			cleaned.limit = source.limit;
		}
		const response = await httpClient.get<
			PaginatedResponse<AdminUserRecord>
		>(API_ENDPOINTS.USERS.BASE, { params: cleaned });
		return response.data;
	},

	async getById(id: string): Promise<AdminUserRecord> {
		try {
			const response = await httpClient.get<AdminUserRecord>(
				`${API_ENDPOINTS.USERS.BASE}/${encodeURIComponent(id)}`,
			);
			return response.data;
		} catch (error) {
			if (!isEndpointUnavailable(error)) {
				throw error;
			}
		}

		// Graceful fallback when API exposes paginated GET /users without GET /users/:id
		const firstPage = await usersService.list({ page: 1, limit: 100 });
		const foundFirst = firstPage.data.find((user) => user.id === id);
		if (foundFirst) {
			return foundFirst;
		}

		const totalPages = Math.min(firstPage.meta.pages, 5);
		for (let page = 2; page <= totalPages; page += 1) {
			const nextPage = await usersService.list({ page, limit: 100 });
			const match = nextPage.data.find((user) => user.id === id);
			if (match) {
				return match;
			}
		}

		throw new ApiClientError({
			message: `User with ID "${id}" not found.`,
			statusCode: 404,
		});
	},

	async update(
		id: string,
		payload: UpdateUserPayload,
	): Promise<AdminUserRecord> {
		const response = await httpClient.patch<AdminUserRecord>(
			`${API_ENDPOINTS.USERS.BASE}/${encodeURIComponent(id)}`,
			payload,
		);
		return response.data;
	},

	async deactivate(id: string): Promise<AdminUserRecord> {
		const response = await httpClient.delete<AdminUserRecord>(
			`${API_ENDPOINTS.USERS.BASE}/${encodeURIComponent(id)}`,
		);
		return response.data;
	},

	async getUserAddresses(id: string): Promise<UserSavedAddress[]> {
		try {
			const response = await httpClient.get<UserSavedAddress[]>(
				`${API_ENDPOINTS.USERS.BASE}/${encodeURIComponent(id)}/addresses`,
			);
			return Array.isArray(response.data) ? response.data : [];
		} catch (error) {
			if (isEndpointUnavailable(error)) {
				return [];
			}
			throw error;
		}
	},

	async listLoginAttempts(
		params?: LoginAttemptsQueryParams,
	): Promise<LoginAttemptsResult> {
		const source = params ?? {};
		const endpoint = source.userId
			? `${API_ENDPOINTS.USERS.BASE}/${encodeURIComponent(source.userId)}/login-attempts`
			: `${API_ENDPOINTS.USERS.BASE}/login-attempts`;

		const cleaned: Record<string, string | number | boolean> = {};
		if (source.email?.trim()) {
			cleaned.email = source.email.trim();
		}
		if (source.success !== undefined) {
			cleaned.success = source.success;
		}
		if (source.reason) {
			cleaned.reason = source.reason;
		}
		if (source.page !== undefined) {
			cleaned.page = source.page;
		}
		if (source.limit !== undefined) {
			cleaned.limit = source.limit;
		}

		try {
			const response = await httpClient.get<
				PaginatedResponse<LoginAttemptRecord> | LoginAttemptRecord[]
			>(endpoint, { params: cleaned });

			if (Array.isArray(response.data)) {
				return {
					attempts: response.data,
					total: response.data.length,
					endpointAvailable: true,
				};
			}

			return {
				attempts: response.data.data ?? [],
				total: response.data.meta?.total ?? response.data.data?.length ?? 0,
				endpointAvailable: true,
			};
		} catch (error) {
			if (isEndpointUnavailable(error)) {
				return {
					attempts: [],
					total: 0,
					endpointAvailable: false,
				};
			}
			throw error;
		}
	},
};
