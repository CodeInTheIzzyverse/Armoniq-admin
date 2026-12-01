import axios, {
	type AxiosError,
	type AxiosInstance,
	type InternalAxiosRequestConfig,
} from 'axios';
import { API_ENDPOINTS } from '@/constants/routes';
import { getApiBaseUrl } from '@/lib/env';
import type { ApiErrorPayload } from '@/types/api.types';
import { ApiClientError } from './api-error';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
	_retry?: boolean;
}

export interface HttpClientAuthCallbacks {
	onUnauthorized?: () => void;
	onForbidden?: () => void;
}

const AUTH_BYPASS_PATHS = [
	API_ENDPOINTS.AUTH.LOGIN,
	API_ENDPOINTS.AUTH.REFRESH,
	API_ENDPOINTS.AUTH.LOGOUT,
];

let authCallbacks: HttpClientAuthCallbacks = {};
let activeRefreshPromise: Promise<void> | null = null;

export function registerHttpClientAuthCallbacks(
	callbacks: HttpClientAuthCallbacks,
): void {
	authCallbacks = callbacks;
}

export function resetHttpClientState(): void {
	authCallbacks = {};
	activeRefreshPromise = null;
}

function shouldAttemptRefresh(config?: RetryableRequestConfig): boolean {
	if (!config || config._retry) {
		return false;
	}

	const url = config.url ?? '';
	return !AUTH_BYPASS_PATHS.some((path) => url.includes(path));
}

export function createHttpClient(baseURL: string = getApiBaseUrl()): AxiosInstance {
	const instance = axios.create({
		baseURL,
		timeout: 15_000,
		withCredentials: true,
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
	});

	instance.interceptors.response.use(
		(response) => response,
		async (error: AxiosError<ApiErrorPayload>) => {
			const originalRequest = error.config as
				| RetryableRequestConfig
				| undefined;
			const status = error.response?.status;

			if (status === 401 && shouldAttemptRefresh(originalRequest)) {
				originalRequest!._retry = true;

				try {
					if (!activeRefreshPromise) {
						activeRefreshPromise = instance
							.post(API_ENDPOINTS.AUTH.REFRESH)
							.then(() => undefined)
							.finally(() => {
								activeRefreshPromise = null;
							});
					}

					await activeRefreshPromise;
					return instance(originalRequest!);
				} catch (refreshError) {
					authCallbacks.onUnauthorized?.();
					return Promise.reject(
						ApiClientError.fromAxiosError(
							refreshError as AxiosError<ApiErrorPayload>,
						),
					);
				}
			}

			if (status === 403) {
				authCallbacks.onForbidden?.();
			}

			return Promise.reject(ApiClientError.fromAxiosError(error));
		},
	);

	return instance;
}

export const httpClient: AxiosInstance = createHttpClient();
