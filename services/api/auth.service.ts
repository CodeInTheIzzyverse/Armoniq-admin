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

	async verifyEmail(token: string, userId: string): Promise<MessageResponse> {
		const { data } = await httpClient.post<MessageResponse>(
			API_ENDPOINTS.AUTH.VERIFY_EMAIL,
			undefined,
			{
				params: { token, userId },
			},
		);
		return data;
	},

	async resendVerification(email: string): Promise<MessageResponse> {
		const { data } = await httpClient.post<MessageResponse>(
			API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
			{ email },
		);
		return data;
	},

	async forgotPassword(email: string): Promise<MessageResponse> {
		const { data } = await httpClient.post<MessageResponse>(
			API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
			{ email },
		);
		return data;
	},

	async resetPassword(payload: {
		userId: string;
		token: string;
		newPassword: string;
	}): Promise<MessageResponse> {
		const { data } = await httpClient.post<MessageResponse>(
			API_ENDPOINTS.AUTH.RESET_PASSWORD,
			payload,
		);
		return data;
	},
};
