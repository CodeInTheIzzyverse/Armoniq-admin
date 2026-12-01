import { API_ENDPOINTS } from '@/constants/routes';
import type {
	AuthUser,
	LoginCredentials,
	LoginResponse,
	MessageResponse,
} from '@/types/auth.types';
import { httpClient } from './http-client';

export const authService = {
	async login(credentials: LoginCredentials): Promise<LoginResponse> {
		const { data } = await httpClient.post<LoginResponse>(
			API_ENDPOINTS.AUTH.LOGIN,
			credentials,
		);
		return data;
	},

	async logout(): Promise<MessageResponse> {
		const { data } = await httpClient.post<MessageResponse>(
			API_ENDPOINTS.AUTH.LOGOUT,
		);
		return data;
	},

	async refresh(): Promise<LoginResponse> {
		const { data } = await httpClient.post<LoginResponse>(
			API_ENDPOINTS.AUTH.REFRESH,
		);
		return data;
	},

	async getCurrentUser(): Promise<AuthUser> {
		const { data } = await httpClient.get<AuthUser>(API_ENDPOINTS.USERS.ME);
		return data;
	},
};
