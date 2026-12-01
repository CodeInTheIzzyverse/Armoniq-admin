import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import {
	ApiClientError,
	createHttpClient,
	registerHttpClientAuthCallbacks,
	resetHttpClientState,
} from '@/services/api';

describe('httpClient interceptors', () => {
	afterEach(() => {
		resetHttpClientState();
	});

	it('automatically refreshes session on 401 and retries the original request', async () => {
		let protectedCalls = 0;
		let refreshCalls = 0;

		const adapter: AxiosAdapter = async (
			config: InternalAxiosRequestConfig,
		) => {
			if (config.url === '/auth/refresh') {
				refreshCalls += 1;
				return {
					data: { ok: true },
					status: 200,
					statusText: 'OK',
					headers: {},
					config,
				};
			}

			protectedCalls += 1;
			if (protectedCalls === 1) {
				throw {
					isAxiosError: true,
					message: 'Unauthorized',
					config,
					response: {
						status: 401,
						data: { statusCode: 401, message: 'Token expired' },
					},
				};
			}

			return {
				data: { id: 'user-1', role: 'ADMIN' },
				status: 200,
				statusText: 'OK',
				headers: {},
				config,
			};
		};

		const client = createHttpClient('http://localhost:4000/api/v1');
		client.defaults.adapter = adapter;

		const response = await client.get('/users/me');

		expect(refreshCalls).toBe(1);
		expect(protectedCalls).toBe(2);
		expect(response.data).toEqual({ id: 'user-1', role: 'ADMIN' });
	});

	it('triggers onUnauthorized callback when refresh fails', async () => {
		const onUnauthorized = vi.fn();
		registerHttpClientAuthCallbacks({ onUnauthorized });

		const adapter: AxiosAdapter = async (
			config: InternalAxiosRequestConfig,
		) => {
			throw {
				isAxiosError: true,
				message: 'Unauthorized',
				config,
				response: {
					status: 401,
					data: { statusCode: 401, message: 'Session expired' },
				},
			};
		};

		const client = createHttpClient('http://localhost:4000/api/v1');
		client.defaults.adapter = adapter;

		await expect(client.get('/users/me')).rejects.toBeInstanceOf(
			ApiClientError,
		);
		expect(onUnauthorized).toHaveBeenCalledTimes(1);
	});

	it('triggers onForbidden callback on 403 without attempting refresh', async () => {
		const onForbidden = vi.fn();
		registerHttpClientAuthCallbacks({ onForbidden });

		const adapter: AxiosAdapter = async (
			config: InternalAxiosRequestConfig,
		) => {
			throw {
				isAxiosError: true,
				message: 'Forbidden',
				config,
				response: {
					status: 403,
					data: { statusCode: 403, message: 'Admin role required' },
				},
			};
		};

		const client = createHttpClient('http://localhost:4000/api/v1');
		client.defaults.adapter = adapter;

		await expect(client.get('/orders')).rejects.toMatchObject({
			statusCode: 403,
			message: 'Admin role required',
		});
		expect(onForbidden).toHaveBeenCalledTimes(1);
	});
});
